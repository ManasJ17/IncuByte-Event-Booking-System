import bcrypt from 'bcryptjs';
import { Organizer, OrganizerDocument } from '../models/Organizer';
import { HttpError } from '../utils/HttpError';
import { createAccessToken } from './tokenService';
import { organizerRegisterSchema, parse, loginSchema } from '../validators';

function safeOrganizer(organizer: OrganizerDocument) {
  return {
    _id: organizer._id,
    name: organizer.name,
    organizationName: organizer.organizationName,
    email: organizer.email,
    phone: organizer.phone,
    description: organizer.description,
    status: organizer.status,
    role: 'organizer' as const,
    createdAt: organizer.createdAt,
    updatedAt: organizer.updatedAt
  };
}

export async function register(input: unknown) {
  const data = parse(organizerRegisterSchema, input);
  try {
    const organizer = await Organizer.create({
      ...data,
      email: data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(data.password, 12),
      status: 'pending'
    });
    return { organizer: safeOrganizer(organizer) };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new HttpError(409, 'An organizer account with this email already exists.', 'EMAIL_TAKEN');
    }
    throw error;
  }
}

export async function login(input: unknown) {
  const data = parse(loginSchema, input);
  const organizer = await Organizer.findOne({ email: data.email.toLowerCase() }).select('+passwordHash');
  if (!organizer || !(await bcrypt.compare(data.password, organizer.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  if (organizer.status !== 'approved') {
    const messages = {
      pending: 'Your organizer application is awaiting approval.',
      rejected: 'Your organizer application was rejected. Contact support for assistance.',
      suspended: 'This organizer account is suspended. Contact support for assistance.',
      approved: ''
    };
    throw new HttpError(403, messages[organizer.status], `ORGANIZER_${organizer.status.toUpperCase()}`);
  }
  return {
    token: createAccessToken(organizer.id, 'organizer'),
    user: safeOrganizer(organizer)
  };
}
