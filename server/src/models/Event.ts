import { model, Schema, Types } from 'mongoose';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

export interface EventFields {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  posterUrl?: string;
  createdBy: Types.ObjectId;
}

const eventSchema = new Schema<EventFields>({
  eventCode: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 40 },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  venue: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, required: true, trim: true, lowercase: true, maxlength: 50 },
  dateTime: { type: Date, required: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 0, validate: Number.isInteger },
  availableSeats: { type: Number, required: true, min: 0, validate: Number.isInteger },
  posterUrl: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

eventSchema.index({ dateTime: 1 });
eventSchema.index({ name: 'text', venue: 'text' });
eventSchema.pre('validate', function validateSeatRange() {
  if (this.availableSeats > this.totalSeats) {
    this.invalidate('availableSeats', 'Available seats cannot exceed total seats.');
  }
});

export const Event = model<EventFields>('Event', eventSchema);
