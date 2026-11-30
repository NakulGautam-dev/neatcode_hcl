// server/src/models/Application.js
import mongoose from 'mongoose';
import { isDbConnected } from '../config/db.js';

const ApplicationSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    applicant: {
      fullName: { type: String, required: true },
      dateOfBirth: { type: String, required: true },
      calculatedAge: { type: Number, required: true },
      annualIncome: { type: Number, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
    },
    statutoryAssessment: {
      passed: { type: Boolean, required: true },
      status: {
        type: String,
        enum: ['PASSED', 'STATUTORY_REJECTED', 'INCOMPLETE_DATA_REQUIRES_MANUAL_REVIEW'],
        required: true,
      },
      reasons: [{ type: String }],
      evaluatedAt: { type: Date, default: Date.now },
    },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'AUTO_APPROVED',
        'PENDING_OFFICER_REVIEW',
        'OFFICER_APPROVED',
        'OFFICER_REJECTED',
        'STATUTORY_REJECTED',
      ],
      default: 'SUBMITTED',
      index: true,
    },
    documents: [
      {
        docType: { type: String, enum: ['ID_PROOF', 'INCOME_CERT'] },
        originalFileName: String,
        fileStoragePath: String,
        mimeType: String,
        fileSize: Number,
        rawText: String,
        metadata: mongoose.Schema.Types.Mixed,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    aiAssessment: {
      extractedData: { type: mongoose.Schema.Types.Mixed, default: null },
      comparison: { type: mongoose.Schema.Types.Mixed, default: null },
      discrepancies: { type: [mongoose.Schema.Types.Mixed], default: [] },
      riskScore: { type: Number, default: null },
      recommendation: { type: String, default: null },
      plainLanguageExplanation: { type: String, default: null },
      officerBriefing: { type: String, default: null },
      evaluatedAt: { type: Date, default: null },
    },
    officerReview: {
      reviewedBy: { type: String, default: null },
      decision: { type: String, default: null },
      remarks: { type: String, default: null },
      reviewedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

const MongooseApplication = mongoose.model('Application', ApplicationSchema);

// In-memory store fallback for zero-dependency local testing
const inMemoryApplications = new Map();

export const ApplicationModel = {
  async create(data) {
    if (isDbConnected()) {
      return await MongooseApplication.create(data);
    }
    const record = {
      _id: `mem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      documents: [],
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryApplications.set(record.trackingId, record);
    return record;
  },

  async findByTrackingId(trackingId) {
    if (isDbConnected()) {
      return await MongooseApplication.findOne({ trackingId });
    }
    return inMemoryApplications.get(trackingId) || null;
  },

  async findById(id) {
    if (isDbConnected()) {
      return await MongooseApplication.findById(id);
    }
    for (const app of inMemoryApplications.values()) {
      if (app._id === id || app.trackingId === id) return app;
    }
    return null;
  },

  async findAll() {
    if (isDbConnected()) {
      return await MongooseApplication.find().sort({ createdAt: -1 });
    }
    return Array.from(inMemoryApplications.values()).reverse();
  },

  async addDocument(trackingId, docPayload) {
    if (isDbConnected()) {
      return await MongooseApplication.findOneAndUpdate(
        { trackingId },
        { $push: { documents: docPayload } },
        { new: true }
      );
    }
    const app = inMemoryApplications.get(trackingId);
    if (app) {
      if (!app.documents) app.documents = [];
      app.documents.push({
        _id: `doc_${Date.now()}`,
        ...docPayload,
        uploadedAt: new Date(),
      });
      app.updatedAt = new Date();
      return app;
    }
    return null;
  },

  async updateVerification(trackingId, aiAssessment, newStatus) {
    if (isDbConnected()) {
      return await MongooseApplication.findOneAndUpdate(
        { trackingId },
        {
          $set: {
            aiAssessment,
            status: newStatus,
          },
        },
        { new: true }
      );
    }
    const app = inMemoryApplications.get(trackingId);
    if (app) {
      app.aiAssessment = aiAssessment;
      app.status = newStatus;
      app.updatedAt = new Date();
      return app;
    }
    return null;
  },

  async recordOfficerReview(trackingId, reviewData, newStatus) {
    if (isDbConnected()) {
      return await MongooseApplication.findOneAndUpdate(
        { trackingId },
        {
          $set: {
            officerReview: reviewData,
            status: newStatus,
          },
        },
        { new: true }
      );
    }
    const app = inMemoryApplications.get(trackingId);
    if (app) {
      app.officerReview = reviewData;
      app.status = newStatus;
      app.updatedAt = new Date();
      return app;
    }
    return null;
  },

  async findForOfficerQueue({ status, riskLevel } = {}) {
    if (isDbConnected()) {
      const query = {};
      if (status) query.status = status;
      if (riskLevel === 'HIGH') query['aiAssessment.riskScore'] = { $gte: 0.40 };
      if (riskLevel === 'LOW') query['aiAssessment.riskScore'] = { $lt: 0.25 };

      return await MongooseApplication.find(query).sort({
        'aiAssessment.riskScore': -1,
        createdAt: -1,
      });
    }

    let apps = Array.from(inMemoryApplications.values());
    if (status) {
      apps = apps.filter((a) => a.status === status);
    }
    if (riskLevel === 'HIGH') {
      apps = apps.filter((a) => (a.aiAssessment?.riskScore || 0) >= 0.40);
    } else if (riskLevel === 'LOW') {
      apps = apps.filter((a) => (a.aiAssessment?.riskScore || 0) < 0.25);
    }

    return apps.sort((a, b) => (b.aiAssessment?.riskScore || 0) - (a.aiAssessment?.riskScore || 0));
  },
};
