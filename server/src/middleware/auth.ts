import { NextFunction, Response } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';
import { Types } from 'mongoose';
import { Organizer } from '../models/Organizer';
import { User } from '../models/User';
import { AuthRequest } from '../types';
import { HttpError } from '../utils/HttpError';
import { verifyAccessToken } from '../services/tokenService';

export async function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.header('authorization');
  if (!header?.startsWith('Bearer ')) return next(new HttpError(401, 'Authentication is required.', 'UNAUTHENTICATED'));
  try {
    const payload = verifyAccessToken(header.slice(7));
    if (!payload.sub || !Types.ObjectId.isValid(payload.sub) ||
      (payload.role !== 'user' && payload.role !== 'admin' && payload.role !== 'organizer')) {
      return next(new HttpError(401, 'Invalid authentication token.', 'INVALID_TOKEN'));
    }
    if (payload.role === 'organizer') {
      const organizer = await Organizer.findById(payload.sub).select('status');
      if (!organizer) return next(new HttpError(401, 'Organizer account no longer exists.', 'INVALID_TOKEN'));
      if (organizer.status !== 'approved') {
        return next(new HttpError(403, `Organizer account is ${organizer.status}.`, `ORGANIZER_${organizer.status.toUpperCase()}`));
      }
    } else {
      const user = await User.findById(payload.sub).select('role');
      if (!user || user.role !== payload.role) return next(new HttpError(401, 'Invalid authentication token.', 'INVALID_TOKEN'));
    }
    req.user = { id: payload.sub, role: payload.role };
    return next();
  } catch (error) {
    if (error instanceof HttpError) return next(error);
    if (error instanceof JsonWebTokenError) {
      return next(new HttpError(401, 'Invalid or expired authentication token.', 'INVALID_TOKEN'));
    }
    return next(error);
  }
}

export async function optionalAuthenticate(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.header('authorization')) return next();
  return authenticate(req, res, next);
}

export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') return next(new HttpError(403, 'Administrator access is required.', 'FORBIDDEN'));
  next();
}

export function requireOrganizer(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'organizer') return next(new HttpError(403, 'An approved organizer account is required.', 'FORBIDDEN'));
  next();
}

export function requireCustomer(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'user') return next(new HttpError(403, 'A customer account is required.', 'FORBIDDEN'));
  next();
}

export function requireEventManager(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin' && req.user?.role !== 'organizer') {
    return next(new HttpError(403, 'Administrator or organizer access is required.', 'FORBIDDEN'));
  }
  next();
}
