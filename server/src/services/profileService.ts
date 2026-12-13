import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { HttpError } from '../utils/HttpError';
import { passwordChangeSchema, parse, profileUpdateSchema } from '../validators';

const profileFields = 'name email phone role createdAt updatedAt';

export async function getProfile(userId: string) {
  const profile = await User.findById(userId).select(profileFields).lean();
  if (!profile) throw new HttpError(404, 'User account not found.', 'USER_NOT_FOUND');
  return profile;
}

export async function updateProfile(userId: string, input: unknown) {
  const data = parse(profileUpdateSchema, input);
  const set: Record<string, string> = {};
  const unset: Record<string, 1> = {};
  if (data.name !== undefined) set.name = data.name;
  if (data.phone !== undefined) {
    if (data.phone) set.phone = data.phone;
    else unset.phone = 1;
  }
  const update: Record<string, Record<string, string> | Record<string, 1>> = {};
  if (Object.keys(set).length) update.$set = set;
  if (Object.keys(unset).length) update.$unset = unset;
  const profile = await User.findByIdAndUpdate(userId, update, { new: true, runValidators: true })
    .select(profileFields)
    .lean();
  if (!profile) throw new HttpError(404, 'User account not found.', 'USER_NOT_FOUND');
  return profile;
}

export async function changePassword(userId: string, input: unknown) {
  const data = parse(passwordChangeSchema, input);
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw new HttpError(404, 'User account not found.', 'USER_NOT_FOUND');
  if (!(await bcrypt.compare(data.currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is incorrect.', 'CURRENT_PASSWORD_INCORRECT');
  }
  if (await bcrypt.compare(data.newPassword, user.passwordHash)) {
    throw new HttpError(400, 'Choose a new password that differs from your current password.', 'PASSWORD_UNCHANGED');
  }
  user.passwordHash = await bcrypt.hash(data.newPassword, 12);
  await user.save();
  return { changed: true };
}
