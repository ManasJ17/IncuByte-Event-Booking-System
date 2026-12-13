import { NextFunction, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AuthRequest } from '../types';
import { HttpError } from '../utils/HttpError';

export function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return next(new HttpError(401, 'Authentication is required.', 'UNAUTHENTICATED'));
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return next(new Error('JWT_SECRET must be configured with at least 32 characters.'));
  try {
    const payload = jwt.verify(header.slice(7), secret) as JwtPayload;
    if (!payload.sub || (payload.role !== 'user' && payload.role !== 'admin')) {
      return next(new HttpError(401, 'Invalid authentication token.', 'INVALID_TOKEN'));
    }
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired authentication token.', 'INVALID_TOKEN'));
  }
}

export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'Administrator access is required.', 'FORBIDDEN'));
  next();
}
