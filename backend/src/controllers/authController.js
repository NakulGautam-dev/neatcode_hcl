// server/src/controllers/authController.js
import { AuthService } from '../services/authService.js';
import { successResponse } from '../utils/responseFormatter.js';

export class AuthController {
  /**
   * POST /api/v1/auth/register
   * Registers a new user and returns JWT.
   */
  static async register(req, res, next) {
    try {
      const result = await AuthService.register(req.body);
      return successResponse(res, result, 'User account created successfully.', 201);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/auth/login
   * Authenticates user and returns JWT.
   */
  static async login(req, res, next) {
    try {
      const result = await AuthService.login(req.body);
      return successResponse(res, result, 'Login successful.', 200);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/auth/me
   * Returns current authenticated user profile.
   */
  static async getMe(req, res, next) {
    try {
      const profile = await AuthService.getProfile(req.user.userId);
      return successResponse(res, profile, 'Profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/auth/logout
   */
  static async logout(req, res) {
    return successResponse(res, null, 'Logged out successfully. Please discard token client-side.', 200);
  }
}
