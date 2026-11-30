// server/src/utils/responseFormatter.js

export function successResponse(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function errorResponse(res, message = 'Error', statusCode = 500, details = null) {
  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
      details,
    },
  });
}
