import bcrypt from 'bcryptjs';
import { User, UserDocument } from '../models/User';
import { HttpError } from '../utils/HttpError';
import { parse, loginSchema, registerSchema } from '../validators';
import { createAccessToken } from './tokenService';

function safeUser(user: UserDocument) {
  return { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, createdAt: user.createdAt, updatedAt: user.updatedAt };
}

function createToken(user: UserDocument): string {
  return createAccessToken(user.id, user.role);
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
