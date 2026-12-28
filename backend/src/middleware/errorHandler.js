import { ApiError } from '../utils/errors.js';

export const notFoundHandler = (_req, res) => res.status(404).json({ error: { message: 'Endpoint not found.' } });

// Express recognises error handlers by their four parameters.
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: { message: error.message, fields: error.fields } });
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: { message: 'The request body is not valid JSON.' } });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: { message: 'The request is too large.' } });
  console.error(error);
  const dbDown = ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'PROTOCOL_CONNECTION_LOST', 'ECONNRESET'].includes(error.code);
  return dbDown
    ? res.status(503).json({ error: { message: 'The service is temporarily unavailable. Please try again shortly.' } })
    : res.status(500).json({ error: { message: 'Something went wrong on our side. Please try again.' } });
}
