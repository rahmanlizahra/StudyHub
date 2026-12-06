// Keep unexpected errors in one place so routes can pass them to Express.
export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  // Express body-parser errors use `status`; app errors can use `statusCode`.
  const statusCode = Number(error.statusCode || error.status) || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  return response.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error' : error.message,
  });
}
