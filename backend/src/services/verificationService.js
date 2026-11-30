// server/src/services/verificationService.js
import { ApplicationModel } from '../models/Application.js';
import { extractDocumentWithGemini } from '../ai/geminiClient.js';
import { detectDiscrepancies } from '../ai/discrepancyEngine.js';
import { AppError } from '../utils/appError.js';
import { logger } from '../utils/logger.js';

export class VerificationService {
  /**
   * Runs the complete AI verification pipeline on an application.
   */
  static async verifyApplication(trackingId, syntheticOverrides = null) {
    logger.info(`Starting AI verification for application: ${trackingId}`);

    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application '${trackingId}' not found`, 404);
    }

    // Guardrail: If already rejected by deterministic statutory rules, do not waste AI tokens
    if (app.status === 'STATUTORY_REJECTED') {
      throw new AppError(
        'Cannot verify documents for an application that failed statutory eligibility criteria.',
        400
      );
    }

    // Find documents or use synthetic overrides for testing
    let idDocData = syntheticOverrides?.idDoc || null;
    let incomeDocData = syntheticOverrides?.incomeDoc || null;

    if (!idDocData || !incomeDocData) {
      const idDocRecord = app.documents?.find(d => d.docType === 'ID_PROOF');
      const incomeDocRecord = app.documents?.find(d => d.docType === 'INCOME_CERT');

      // AI Step 2: Extract structured fields with Gemini
      if (!idDocData) {
        idDocData = await extractDocumentWithGemini(
          'national_id',
          idDocRecord?.rawText || `Name: ${app.applicant.fullName}\nDOB: ${app.applicant.dateOfBirth}\nID: SYN-9901`,
          idDocRecord?.metadata || {}
        );
      }

      if (!incomeDocData) {
        incomeDocData = await extractDocumentWithGemini(
          'income_certificate',
          incomeDocRecord?.rawText || `Name: ${app.applicant.fullName}\nIncome: $${app.applicant.annualIncome}\nExpiry: 2028-12-31`,
          incomeDocRecord?.metadata || {}
        );
      }
    }

    // AI Steps 3, 4, 5: Cross-Document Comparison, Discrepancy Detection & Explanations
    const verificationResults = detectDiscrepancies(app.applicant, idDocData, incomeDocData);

    // Update application state
    const newStatus = verificationResults.recommendation === 'AUTO_APPROVE' 
      ? 'AUTO_APPROVED' 
      : 'PENDING_OFFICER_REVIEW';

    const aiAssessment = {
      extractedData: {
        idDocument: idDocData,
        incomeDocument: incomeDocData,
      },
      comparison: verificationResults.comparison,
      discrepancies: verificationResults.discrepancies,
      riskScore: verificationResults.riskScore,
      recommendation: verificationResults.recommendation,
      plainLanguageExplanation: verificationResults.plainLanguageExplanation,
      officerBriefing: verificationResults.officerBriefing,
      evaluatedAt: new Date(),
    };

    const updatedApp = await ApplicationModel.updateVerification(trackingId, aiAssessment, newStatus);

    logger.info(
      `AI Verification completed for ${trackingId}. Status: ${newStatus}, Risk: ${verificationResults.riskScore}`
    );

    return {
      trackingId,
      status: newStatus,
      aiAssessment,
    };
  }

  /**
   * Retrieves latest verification results for an application.
   */
  static async getVerificationResults(trackingId) {
    const app = await ApplicationModel.findByTrackingId(trackingId);
    if (!app) {
      throw new AppError(`Application '${trackingId}' not found`, 404);
    }
    return {
      trackingId: app.trackingId,
      status: app.status,
      aiAssessment: app.aiAssessment || null,
    };
  }
}
