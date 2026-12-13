import { HydratedDocument, model, Schema } from 'mongoose';

export type OrganizerStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface OrganizerFields {
  name: string;
  organizationName: string;
  email: string;
  phone: string;
  passwordHash: string;
  description?: string;
  status: OrganizerStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export type OrganizerDocument = HydratedDocument<OrganizerFields>;

const organizerSchema = new Schema<OrganizerFields>({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  organizationName: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  passwordHash: { type: String, required: true, select: false },
  description: { type: String, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending', required: true, index: true }
}, { timestamps: true });

export const Organizer = model<OrganizerFields>('Organizer', organizerSchema);
