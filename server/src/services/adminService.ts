import { Types } from 'mongoose';
import { Organizer, OrganizerStatus } from '../models/Organizer';
import { HttpError } from '../utils/HttpError';

export async function listOrganizers(status?: OrganizerStatus) {
  const filter = status ? { status } : {};
  return Organizer.find(filter).select('-passwordHash').sort({ createdAt: -1 }).lean();
}

export async function changeOrganizerStatus(id: string, action: 'approve' | 'reject' | 'suspend' | 'activate') {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid organizer ID.', 'INVALID_ID');
  const transitions: Record<typeof action, { from: OrganizerStatus[]; to: OrganizerStatus }> = {
    approve: { from: ['pending'], to: 'approved' },
    reject: { from: ['pending'], to: 'rejected' },
    suspend: { from: ['approved'], to: 'suspended' },
    activate: { from: ['suspended', 'rejected'], to: 'approved' }
  };
  const transition = transitions[action];
  const organizer = await Organizer.findOneAndUpdate(
    { _id: id, status: { $in: transition.from } },
    { $set: { status: transition.to } },
    { new: true, runValidators: true }
  ).select('-passwordHash');
  if (organizer) return organizer;
  const existing = await Organizer.exists({ _id: id });
  if (!existing) throw new HttpError(404, 'Organizer not found.', 'ORGANIZER_NOT_FOUND');
  throw new HttpError(409, `Organizer cannot be ${action}ed from its current status.`, 'INVALID_STATUS_TRANSITION');
}
