import { Types } from 'mongoose';
import { Booking } from '../models/Booking';
import { Event } from '../models/Event';
import { HttpError } from '../utils/HttpError';
import { eventSchema, eventUpdateSchema, parse } from '../validators';

function duplicateCode(error: unknown): never {
  if ((error as { code?: number }).code === 11000) throw new HttpError(409, 'An event with this event code already exists.', 'EVENT_CODE_TAKEN');
  throw error;
}

export async function createEvent(input: unknown, userId: string, posterUrl?: string) {
  const data = parse(eventSchema, input);
  try {
    return await Event.create({
      ...data,
      availableSeats: data.availableSeats ?? data.totalSeats,
      createdBy: new Types.ObjectId(userId),
      ...(posterUrl ? { posterUrl } : {})
    });
  } catch (error) {
    return duplicateCode(error);
  }
}

export async function listEvents() {
  return Event.find({ dateTime: { $gt: new Date() } }).sort({ dateTime: 1 }).lean();
}

export async function searchEvents(query: Record<string, unknown>) {
  const filter: Record<string, unknown> = { dateTime: { $gt: new Date() } };
  const text = typeof query.name === 'string' ? query.name.trim() : '';
  if (text) filter.name = { $regex: escapeRegex(text), $options: 'i' };
  if (typeof query.venue === 'string' && query.venue.trim()) filter.venue = { $regex: escapeRegex(query.venue.trim()), $options: 'i' };
  if (typeof query.category === 'string' && query.category.trim()) filter.category = query.category.trim().toLowerCase();
  const dateTime: Record<string, Date> = { $gt: new Date() };
  if (query.from) dateTime.$gte = parseDate(query.from, 'from');
  if (query.to) dateTime.$lte = parseDate(query.to, 'to');
  filter.dateTime = dateTime;
  const price: Record<string, number> = {};
  if (query.minPrice !== undefined) price.$gte = parseNumber(query.minPrice, 'minPrice');
  if (query.maxPrice !== undefined) price.$lte = parseNumber(query.maxPrice, 'maxPrice');
  if (price.$gte !== undefined && price.$lte !== undefined && price.$gte > price.$lte) throw new HttpError(400, 'minPrice cannot exceed maxPrice.', 'INVALID_FILTER');
  if (Object.keys(price).length) filter.ticketPrice = price;
  return Event.find(filter).sort({ dateTime: 1 }).lean();
}

export async function updateEvent(id: string, input: unknown, posterUrl?: string) {
  const data = parse(eventUpdateSchema, input);
  if (!Object.keys(data).length && !posterUrl) throw new HttpError(400, 'Provide at least one event field to update.', 'EMPTY_UPDATE');
  if (data.totalSeats !== undefined || data.availableSeats !== undefined) {
    const current = await Event.findById(id);
    if (!current) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
    const bookedSeats = current.totalSeats - current.availableSeats;
    const nextTotal = data.totalSeats ?? current.totalSeats;
    if (nextTotal < bookedSeats) throw new HttpError(400, 'Total seats cannot be lower than the number of already-booked seats.', 'INVALID_SEATS');
    const nextAvailable = data.availableSeats ?? nextTotal - bookedSeats;
    if (nextAvailable > nextTotal - bookedSeats) {
      throw new HttpError(400, 'Available seats cannot exceed the unbooked event capacity.', 'INVALID_SEATS');
    }
    data.totalSeats = nextTotal;
    data.availableSeats = nextAvailable;
  }
  const update: Record<string, unknown> = { ...data };
  if (posterUrl) update.posterUrl = posterUrl;
  try {
    const event = await Event.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
    return event;
  } catch (error) {
    return duplicateCode(error);
  }
}

export async function deleteEvent(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid event ID.', 'INVALID_ID');
  const event = await Event.findById(id);
  if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  if (await Booking.exists({ event: event._id, status: 'confirmed' })) {
    throw new HttpError(409, 'An event with confirmed bookings cannot be deleted.', 'EVENT_HAS_BOOKINGS');
  }
  await event.deleteOne();
  return event;
}

export async function addSeats(id: string, seats: unknown) {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid event ID.', 'INVALID_ID');
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) throw new HttpError(400, 'seats must be a positive whole number.', 'VALIDATION_ERROR');
  const event = await Event.findByIdAndUpdate(id, { $inc: { totalSeats: seats, availableSeats: seats } }, { new: true, runValidators: true });
  if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  return event;
}

function parseDate(value: unknown, field: string): Date {
  const date = new Date(String(value));
  if (!Number.isFinite(date.getTime())) throw new HttpError(400, `${field} must be a valid date.`, 'INVALID_FILTER');
  return date;
}

function parseNumber(value: unknown, field: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) throw new HttpError(400, `${field} must be a non-negative number.`, 'INVALID_FILTER');
  return parsed;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
