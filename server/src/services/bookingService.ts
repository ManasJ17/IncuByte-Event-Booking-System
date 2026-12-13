import { randomBytes } from 'node:crypto';
import { Types } from 'mongoose';
import { Booking } from '../models/Booking';
import { Event } from '../models/Event';
import { User } from '../models/User';
import { HttpError } from '../utils/HttpError';
import { parse, ticketsSchema } from '../validators';

function newConfirmationId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  return `GTH-${timestamp}-${randomBytes(4).toString('hex').toUpperCase()}`;
}

function isDuplicateConfirmation(error: unknown) {
  const duplicate = error as { code?: number; keyPattern?: Record<string, unknown> };
  return duplicate.code === 11000 && Boolean(duplicate.keyPattern?.confirmationId);
}

export async function bookEvent(eventId: string, userId: string, input: unknown) {
  if (!Types.ObjectId.isValid(eventId)) throw new HttpError(400, 'Invalid event ID.', 'INVALID_ID');
  const { tickets } = parse(ticketsSchema, input);
  const now = new Date();
  const event = await Event.findOneAndUpdate(
    { _id: eventId, dateTime: { $gt: now }, availableSeats: { $gte: tickets } },
    { $inc: { availableSeats: -tickets } },
    { new: true }
  );
  if (!event) {
    const existing = await Event.findById(eventId).select('dateTime availableSeats');
    if (!existing) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
    if (existing.dateTime <= now) throw new HttpError(400, 'Events that have started cannot be booked.', 'EVENT_STARTED');
    throw new HttpError(409, 'Not enough seats are available.', 'INSUFFICIENT_SEATS');
  }
  try {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        return await Booking.create({
          confirmationId: newConfirmationId(),
          user: new Types.ObjectId(userId),
          event: event._id,
          tickets,
          unitPriceAtBooking: event.ticketPrice,
          totalPrice: event.ticketPrice * tickets,
          bookedAt: now,
          status: 'confirmed'
        });
      } catch (error) {
        if (!isDuplicateConfirmation(error) || attempt === 2) throw error;
      }
    }
    throw new Error('Unable to generate a unique booking confirmation ID.');
  } catch (error) {
    const restored = await Event.updateOne({ _id: event._id }, { $inc: { availableSeats: tickets } });
    if (restored.modifiedCount !== 1) throw new Error('Booking creation failed and the seat reservation could not be restored.', { cause: error });
    throw error;
  }
}

async function ensureConfirmationId(booking: { _id: Types.ObjectId; confirmationId?: string }) {
  if (booking.confirmationId) return booking.confirmationId;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const confirmationId = newConfirmationId();
    try {
      const updated = await Booking.findOneAndUpdate(
        { _id: booking._id, $or: [{ confirmationId: { $exists: false } }, { confirmationId: null }] },
        { $set: { confirmationId } },
        { new: true }
      ).select('confirmationId');
      if (updated?.confirmationId) return updated.confirmationId;
      const current = await Booking.findById(booking._id).select('confirmationId').lean();
      if (current?.confirmationId) return current.confirmationId;
    } catch (error) {
      if (!isDuplicateConfirmation(error) || attempt === 2) throw error;
    }
  }
  throw new Error('Unable to assign a unique booking confirmation ID.');
}

export async function getUserBookings(userId: string) {
  const bookings = await Booking.find({ user: new Types.ObjectId(userId) }).sort({ bookedAt: -1 });
  await Promise.all(bookings.map(async (booking) => {
    booking.confirmationId = await ensureConfirmationId(booking);
  }));
  return Booking.populate(bookings, { path: 'event' });
}

export async function getUserBookingTicket(bookingId: string, userId: string) {
  if (!Types.ObjectId.isValid(bookingId)) throw new HttpError(400, 'Invalid booking ID.', 'INVALID_ID');
  const booking = await Booking.findOne({ _id: bookingId, user: new Types.ObjectId(userId) })
    .populate('event')
    .populate('user', 'name email');
  if (!booking) throw new HttpError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
  const confirmationId = await ensureConfirmationId(booking);
  const customer = await User.findById(userId).select('name email').lean();
  if (!customer) throw new HttpError(404, 'Booking customer not found.', 'CUSTOMER_NOT_FOUND');
  return { booking, confirmationId, customer };
}

export async function getOrganizerBookings(organizerId: string) {
  const events = await Event.find({ organizerId: new Types.ObjectId(organizerId) }).select('_id').lean();
  return Booking.find({ event: { $in: events.map((event) => event._id) } })
    .populate('event')
    .populate('user', 'name email')
    .sort({ bookedAt: -1 })
    .lean();
}

export async function cancelBooking(bookingId: string, userId: string) {
  if (!Types.ObjectId.isValid(bookingId)) throw new HttpError(400, 'Invalid booking ID.', 'INVALID_ID');
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new HttpError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
  if (booking.user.toString() !== userId) throw new HttpError(403, 'You can only cancel your own bookings.', 'FORBIDDEN');
  const event = await Event.findById(booking.event);
  if (!event) throw new HttpError(404, 'The booked event no longer exists.', 'EVENT_NOT_FOUND');
  if (event.dateTime <= new Date()) throw new HttpError(400, 'Bookings cannot be cancelled after an event starts.', 'EVENT_STARTED');
  const updated = await Booking.findOneAndUpdate(
    { _id: bookingId, user: new Types.ObjectId(userId), status: 'confirmed' },
    { $set: { status: 'cancelled' } },
    { new: true }
  );
  if (!updated) throw new HttpError(409, 'This booking has already been cancelled.', 'ALREADY_CANCELLED');
  try {
    const restored = await Event.updateOne({ _id: event._id }, { $inc: { availableSeats: booking.tickets } });
    if (restored.modifiedCount !== 1) throw new Error('Could not restore seats after cancellation.');
    return updated;
  } catch (error) {
    const rolledBack = await Booking.updateOne({ _id: updated._id, status: 'cancelled' }, { $set: { status: 'confirmed' } });
    if (rolledBack.modifiedCount !== 1) throw new Error('Seat restoration failed and booking cancellation could not be rolled back.', { cause: error });
    throw error;
  }
}
