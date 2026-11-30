// server/src/controllers/applicationController.js
import { ApplicationService } from '../services/applicationService.js';
import { successResponse } from '../utils/responseFormatter.js';

export class ApplicationController {
  /**
   * POST /api/v1/applications
   * Creates a new citizen application and executes statutory eligibility pre-check.
   */
  static async createApplication(req, res, next) {
    try {
      const application = await ApplicationService.submitApplication(req.body);

      const isEligible = application.statutoryAssessment.passed;
      const message = isEligible
        ? 'Application registered successfully and statutory eligibility pre-check passed.'
        : 'Application registered. Notice: Statutory eligibility criteria were not met.';

      const statusCode = isEligible ? 201 : 200;

      return successResponse(res, application, message, statusCode);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/applications/:trackingId
   * Retrieves an application by its unique tracking ID.
   */
  static async getApplication(req, res, next) {
    try {
      const { trackingId } = req.params;
      const application = await ApplicationService.getApplicationByTrackingId(trackingId);
      return successResponse(res, application, 'Application details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/applications
   * Lists all applications.
   */
  static async listApplications(req, res, next) {
    try {
      const applications = await ApplicationService.listApplications();
      return successResponse(res, applications, 'Applications list retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
}
