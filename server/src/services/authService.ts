import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, UserDocument } from '../models/User';
import { HttpError } from '../utils/HttpError';
import { parse, loginSchema, registerSchema } from '../validators';

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  return secret;
}

function safeUser(user: UserDocument) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt, updatedAt: user.updatedAt };
}

function createToken(user: UserDocument): string {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
  const match = /^(\d+)(s|m|h|d)$/.exec(expiresIn);
  if (!match) throw new Error('JWT_EXPIRES_IN must be a positive number followed by s, m, h, or d.');
  const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
  const expiresInSeconds = Number(match[1]) * multipliers[match[2]];
  if (!Number.isSafeInteger(expiresInSeconds) || expiresInSeconds < 1) throw new Error('JWT_EXPIRES_IN must resolve to a positive number of seconds.');
  return jwt.sign({ role: user.role }, jwtSecret(), {
    subject: user.id,
    expiresIn: expiresInSeconds
  });
}

export async function register(input: unknown) {
  const data = parse(registerSchema, input);
  try {
    const user = await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12),
      role: 'user'
    });
    return { token: createToken(user), user: safeUser(user) };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new HttpError(409, 'An account with this email already exists.', 'EMAIL_TAKEN');
    throw error;
  }
}

export async function login(input: unknown) {
  const data = parse(loginSchema, input);
  const user = await User.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  return { token: createToken(user), user: safeUser(user) };
}
