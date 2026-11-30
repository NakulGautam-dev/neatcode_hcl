// server/src/middleware/roleMiddleware.js
import { AppError } from '../utils/appError.js';

/**
 * Enforces Role-Based Access Control (RBAC).
 * Example: requireRoles('OFFICER', 'ADMIN')
 */
export function requireRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required to verify permissions.', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access Denied: Role '${req.user.role}' does not have sufficient permissions. Required: [${allowedRoles.join(
            ', '
          )}]`,
          403
        )
      );
    }

    next();
  };
}
