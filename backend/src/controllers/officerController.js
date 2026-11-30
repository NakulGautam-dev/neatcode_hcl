// server/src/controllers/officerController.js
import { OfficerService } from '../services/officerService.js';
import { successResponse } from '../utils/responseFormatter.js';

export class OfficerController {
  /**
   * GET /api/v1/officer/applications
   * Lists applications requiring officer triage.
   */
  static async getQueue(req, res, next) {
    try {
      const { status, riskLevel } = req.query;
      const result = await OfficerService.getTriageQueue({ status, riskLevel });
      return successResponse(res, result, 'Officer triage queue retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/officer/applications/:trackingId
   * Retrieves deep review package for a single application.
   */
  static async getDetail(req, res, next) {
    try {
      const { trackingId } = req.params;
      const application = await OfficerService.getApplicationDetail(trackingId);
      return successResponse(res, application, 'Application review package retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/officer/applications/:trackingId/decision
   * Records human officer authoritative approval or rejection.
   */
  static async makeDecision(req, res, next) {
    try {
      const { trackingId } = req.params;
      const { decision, remarks, officerName } = req.body;

      const result = await OfficerService.submitDecision(trackingId, {
        decision,
        remarks,
        officerName,
      });

      const message = decision === 'OFFICER_APPROVED'
        ? 'Application approved successfully by verification officer.'
        : 'Application rejected by verification officer with audited justification remarks.';

      return successResponse(res, result, message, 200);
    } catch (error) {
      next(error);
    }
  }
}
