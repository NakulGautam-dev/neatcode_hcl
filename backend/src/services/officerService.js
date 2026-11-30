// server/src/services/officerService.js
import { ApplicationModel } from '../models/Application.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

export class OfficerService {
  /**
   * Retrieves the queue of applications requiring officer attention.
   * Can filter by status and riskLevel (HIGH, LOW).
   */
  static async getTriageQueue(filters = {}) {
    logger.info(`Fetching officer triage queue with filters: ${JSON.stringify(filters)}`);
    const applications = await ApplicationModel.findForOfficerQueue(filters);

    // Format for dashboard cards
    const summaryList = applications.map((app) => ({
      trackingId: app.trackingId,
      applicantName: app.applicant.fullName,
      calculatedAge: app.applicant.calculatedAge,
      annualIncome: app.applicant.annualIncome,
      status: app.status,
      statutoryPassed: app.statutoryAssessment?.passed || false,
      riskScore: app.aiAssessment?.riskScore ?? null,
      recommendation: app.aiAssessment?.recommendation ?? 'PENDING_AI_VERIFY',
      discrepancyCount: app.aiAssessment?.discrepancies?.length || 0,
      hasHighSeverityDiscrepancy: app.aiAssessment?.discrepancies?.some((d) => d.severity === 'HIGH') || false,
      createdAt: app.createdAt,
    }));

    return {
      total: summaryList.length,
      applications: summaryList,
    };
  }

  /**
   * Retrieves full details for deep inspection by the officer.
   */
  static async getApplicationDetail(trackingId) {
    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application '${trackingId}' not found`, 404);
    }

    return {
      trackingId: app.trackingId,
      status: app.status,
      applicant: app.applicant,
      statutoryAssessment: app.statutoryAssessment,
      documents: app.documents,
      aiAssessment: app.aiAssessment,
      officerReview: app.officerReview || null,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    };
  }

  /**
   * Submits an authoritative human officer decision.
   */
  static async submitDecision(trackingId, { decision, remarks, officerName }) {
    logger.info(`Officer '${officerName}' submitting decision '${decision}' for '${trackingId}'`);

    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application '${trackingId}' not found`, 404);
    }

    // Business Rule 1: Cannot approve an application that failed statutory law (e.g. Underage)
    if (app.statutoryAssessment?.passed === false && decision === 'OFFICER_APPROVED') {
      throw new AppError(
        'Statutory Violation: An officer cannot override statutory law. This application is legally ineligible.',
        422
      );
    }

    // Business Rule 2: Cannot re-decide an application that is already in terminal state
    if (app.status === 'OFFICER_APPROVED' || app.status === 'OFFICER_REJECTED') {
      throw new AppError(
        `Application is already finalized with status '${app.status}'. Decisions are immutable.`,
        409
      );
    }

    const reviewRecord = {
      reviewedBy: officerName || 'Verification Officer (Duty Desk)',
      decision,
      remarks,
      reviewedAt: new Date(),
    };

    const updatedApp = await ApplicationModel.recordOfficerReview(trackingId, reviewRecord, decision);

    logger.info(`Application '${trackingId}' finalized as '${decision}' by '${reviewRecord.reviewedBy}'`);

    return {
      trackingId: updatedApp.trackingId,
      previousStatus: app.status,
      newStatus: decision,
      officerReview: reviewRecord,
    };
  }
}
