import jwt, { JwtPayload } from 'jsonwebtoken';
import { UserRole } from '../types';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  return secret;
}

export function createAccessToken(id: string, role: UserRole): string {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  if (!match) throw new Error('JWT_EXPIRES_IN must be a positive number followed by s, m, h, or d.');
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  const expiresInSeconds = Number(match[1]) * multipliers[match[2]];
  if (!Number.isSafeInteger(expiresInSeconds) || expiresInSeconds < 1) {
    throw new Error('JWT_EXPIRES_IN must resolve to a positive number of seconds.');
  }
  return jwt.sign({ role }, jwtSecret(), { subject: id, expiresIn: expiresInSeconds });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, jwtSecret()) as JwtPayload;
}
