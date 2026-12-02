/* eslint-disable no-unused-vars */
function notFound(req, res) {
  res.status(404).json({ error: 'Not Found', code: 'NOT_FOUND', message: `No API route for ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Bad Request', code: 'BAD_JSON', message: 'Request body is not valid JSON.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Server Error', code: 'SERVER_ERROR', message: 'Something went wrong on the server.' });
}

/** Wraps async route handlers so thrown errors reach errorHandler. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Small helper for 400 responses. */
function badRequest(res, message, fields) {
  return res.status(400).json({ error: 'Bad Request', code: 'VALIDATION_ERROR', message, fields });
}

module.exports = { notFound, errorHandler, asyncHandler, badRequest };
