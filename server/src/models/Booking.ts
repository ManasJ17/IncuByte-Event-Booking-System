import { model, Schema, Types } from 'mongoose';

export interface BookingFields {
  user: Types.ObjectId;
  event: Types.ObjectId;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  bookedAt: Date;
  status: 'confirmed' | 'cancelled';
}

const bookingSchema = new Schema<BookingFields>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
  tickets: { type: Number, required: true, min: 1, validate: Number.isInteger },
  unitPriceAtBooking: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  bookedAt: { type: Date, required: true, default: Date.now },
  status: { type: String, enum: ['confirmed', 'cancelled'], required: true, default: 'confirmed' }
}, { timestamps: true });

bookingSchema.index({ user: 1, bookedAt: -1 });
export const Booking = model<BookingFields>('Booking', bookingSchema);
