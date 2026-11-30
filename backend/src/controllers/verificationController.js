// server/src/controllers/verificationController.js
import { VerificationService } from '../services/verificationService.js';
import { successResponse } from '../utils/responseFormatter.js';

export class VerificationController {
  /**
   * POST /api/v1/applications/:trackingId/verify
   * Triggers the full Gemini AI extraction, cross-document comparison, and discrepancy evaluation.
   */
  static async verifyApplication(req, res, next) {
    try {
      const { trackingId } = req.params;
      const { syntheticOverrides } = req.body || {};

      const result = await VerificationService.verifyApplication(trackingId, syntheticOverrides);

      const message = result.status === 'AUTO_APPROVED'
        ? 'AI verification successful. Application auto-approved with low risk.'
        : 'AI verification complete. Application flagged for human officer review due to detected discrepancies.';

      return successResponse(res, result, message, 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/applications/:trackingId/verification
   * Returns latest verification results and plain-language guidance.
   */
  static async getVerification(req, res, next) {
    try {
      const { trackingId } = req.params;
      const result = await VerificationService.getVerificationResults(trackingId);
      return successResponse(res, result, 'Verification assessment retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}
