// server/src/middleware/validationMiddleware.js
import { AppError } from '../utils/appError.js';

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errorDetails = result.error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));

      return next(new AppError('Input validation failed', 400, errorDetails));
    }

    req.body = result.data;
    next();
  };
}
