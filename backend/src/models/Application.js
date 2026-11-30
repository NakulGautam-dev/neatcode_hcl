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
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    aiAssessment: {
      extractedData: { type: mongoose.Schema.Types.Mixed, default: null },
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
};
