import { ErrorRequestHandler, RequestHandler } from 'express';
import { MulterError } from 'multer';
import { HttpError } from '../utils/HttpError';

export const notFound: RequestHandler = (_req, _res, next) => {
  next(new HttpError(404, 'Route not found.', 'NOT_FOUND'));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const known = error instanceof HttpError || typeof error.statusCode === 'number' || error instanceof MulterError;
  const status = error instanceof MulterError
    ? error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    : known ? (error.statusCode as number) : error.name === 'ValidationError' ? 400 : 500;
  const message = known ? error.message : error.name === 'ValidationError' ? error.message : 'An unexpected server error occurred.';
  if (status >= 500) console.error(error);
  res.status(status).json({
    success: false,
    error: { code: known ? error.code || 'REQUEST_ERROR' : error.name === 'ValidationError' ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR', message }
  });
};
