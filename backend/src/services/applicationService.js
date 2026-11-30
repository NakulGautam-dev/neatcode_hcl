// server/src/services/applicationService.js
import { ApplicationModel } from '../models/Application.js';
import { evaluateStatutoryEligibility } from '../rules/eligibilityRules.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

export class ApplicationService {
  /**
   * Generates a readable, unique citizen tracking ID.
   * Format: APP-YYYYMMDD-XXXX (e.g. APP-20261130-A8F2)
   */
  static generateTrackingId() {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = Math.random().toString(16).substring(2, 6).toUpperCase();
    return `APP-${dateStr}-${randomHex}`;
  }

  /**
   * Submits a citizen onboarding application and runs deterministic statutory checks.
   */
  static async submitApplication(applicantData) {
    logger.info(`Processing application submission for: ${applicantData.fullName}`);

    // 1. Evaluate deterministic statutory eligibility rules
    const statutoryAssessment = evaluateStatutoryEligibility(applicantData);

    // 2. Determine initial application status
    let initialStatus = 'SUBMITTED';
    if (!statutoryAssessment.passed) {
      if (statutoryAssessment.status === 'STATUTORY_REJECTED') {
        initialStatus = 'STATUTORY_REJECTED';
      } else {
        initialStatus = 'PENDING_OFFICER_REVIEW';
      }
    }

    // 3. Generate unique tracking identifier
    const trackingId = this.generateTrackingId();

    // 4. Construct application entity
    const applicationPayload = {
      trackingId,
      applicant: {
        fullName: applicantData.fullName,
        dateOfBirth: applicantData.dateOfBirth,
        calculatedAge: statutoryAssessment.calculatedAge,
        annualIncome: applicantData.annualIncome,
        phone: applicantData.phone,
        address: applicantData.address,
      },
      statutoryAssessment: {
        passed: statutoryAssessment.passed,
        status: statutoryAssessment.status,
        reasons: statutoryAssessment.reasons,
        evaluatedAt: new Date(),
      },
      status: initialStatus,
      documents: [],
    };

    // 5. Persist record
    const savedApplication = await ApplicationModel.create(applicationPayload);

    logger.info(
      `Application ${trackingId} created with status: ${initialStatus} (Statutory: ${statutoryAssessment.status})`
    );

    return savedApplication;
  }

  /**
   * Retrieves an application by tracking ID.
   */
  static async getApplicationByTrackingId(trackingId) {
    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application with tracking ID '${trackingId}' not found`, 404);
    }
    return app;
  }

  /**
   * Lists all applications (for officer/admin overview).
   */
  static async listApplications() {
    return await ApplicationModel.findAll();
  }
}
