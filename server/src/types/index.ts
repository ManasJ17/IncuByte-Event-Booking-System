import { Request } from 'express';
import { Types } from 'mongoose';

export type UserRole = 'user' | 'admin' | 'organizer';
export interface AuthUser {
  id: string;
  role: UserRole;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export interface SafeUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}
