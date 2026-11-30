// server/src/middleware/errorHandler.js
import { logger } from '../utils/logger.js';
import { errorResponse } from '../utils/responseFormatter.js';

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (statusCode >= 500) {
    logger.error(`Unhandled Server Error: ${err.message}`, err.stack);
  } else {
    logger.warn(`Client Request Error [${statusCode}]: ${err.message}`);
  }

  return errorResponse(res, message, statusCode, err.details || null);
}
