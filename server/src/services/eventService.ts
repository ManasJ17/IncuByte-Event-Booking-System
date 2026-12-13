import { Types } from 'mongoose';
import { Booking } from '../models/Booking';
import { Event } from '../models/Event';
import { Organizer } from '../models/Organizer';
import { AuthUser } from '../types';
import { HttpError } from '../utils/HttpError';
import { eventDiscoveryQuerySchema, eventSchema, eventUpdateSchema, parse } from '../validators';

function duplicateCode(error: unknown): never {
  if ((error as { code?: number }).code === 11000) throw new HttpError(409, 'An event with this event code already exists.', 'EVENT_CODE_TAKEN');
  throw error;
}

export async function createEvent(input: unknown, actor: AuthUser, posterUrl?: string) {
  const data = parse(eventSchema, input);
  try {
    return await Event.create({
      ...data,
      availableSeats: data.availableSeats ?? data.totalSeats,
      ...(actor.role === 'organizer'
        ? { organizerId: new Types.ObjectId(actor.id) }
        : { createdBy: new Types.ObjectId(actor.id) }),
      ...(posterUrl ? { posterUrl } : {})
    });
  } catch (error) {
    return duplicateCode(error);
  }
}

export async function listOrganizerEvents(organizerId: string) {
  return Event.find({ organizerId: new Types.ObjectId(organizerId) }).sort({ dateTime: 1 }).lean();
}

export async function listEvents(actor?: AuthUser) {
  const filter: Record<string, unknown> = { dateTime: { $gt: new Date() } };
  if (actor?.role !== 'admin') {
    const approvedOrganizerIds = await Organizer.find({ status: 'approved' }).distinct('_id');
    filter.$or = [
      { organizerId: { $exists: false } },
      { organizerId: { $in: approvedOrganizerIds } }
    ];
  }
  return Event.find(filter).sort({ dateTime: 1 }).lean();
}

export async function searchEvents(query: Record<string, unknown>) {
  const options = parse(eventDiscoveryQuerySchema, query);
  const filter: Record<string, unknown> = { dateTime: { $gt: new Date() } };
  const publicOrganizerIds = await Organizer.find({ status: 'approved' }).distinct('_id');
  const conditions: Record<string, unknown>[] = [{
    $or: [
      { organizerId: { $exists: false } },
      { organizerId: { $in: publicOrganizerIds } }
    ]
  }];
  const text = options.q || options.name || '';
  if (text) {
    const escaped = escapeRegex(text);
    const [textEventIds, descriptionOrCategoryIds, organizerIds] = await Promise.all([
      Event.find({ $text: { $search: text } }).distinct('_id'),
      Event.find({
        $or: [
          { description: { $regex: escaped, $options: 'i' } },
          { category: { $regex: escaped, $options: 'i' } }
        ]
      }).distinct('_id'),
      Organizer.find({
        status: 'approved',
        $or: [
          { name: { $regex: escaped, $options: 'i' } },
          { organizationName: { $regex: escaped, $options: 'i' } }
        ]
      }).distinct('_id')
    ]);
    conditions.push({
      $or: [
        { _id: { $in: [...textEventIds, ...descriptionOrCategoryIds] } },
        { organizerId: { $in: organizerIds } }
      ]
    });
  }
  if (options.location) filter.venue = { $regex: escapeRegex(options.location), $options: 'i' };
  else if (options.venue) filter.venue = { $regex: escapeRegex(options.venue), $options: 'i' };
  if (options.category) filter.category = options.category.toLowerCase();
  const dateTime = filter.dateTime as Record<string, Date>;
  if (options.from) dateTime.$gte = parseDate(options.from, 'from');
  if (options.to) dateTime.$lte = parseDate(options.to, 'to');
  if (options.from && options.to && dateTime.$gte > dateTime.$lte) {
    throw new HttpError(400, 'from cannot be later than to.', 'INVALID_FILTER');
  }
  const price: Record<string, number> = {};
  if (options.minPrice !== undefined) price.$gte = parseNumber(options.minPrice, 'minPrice');
  if (options.maxPrice !== undefined) price.$lte = parseNumber(options.maxPrice, 'maxPrice');
  if (price.$gte !== undefined && price.$lte !== undefined && price.$gte > price.$lte) throw new HttpError(400, 'minPrice cannot exceed maxPrice.', 'INVALID_FILTER');
  if (Object.keys(price).length) filter.ticketPrice = price;
  if (options.availableOnly === 'true') filter.availableSeats = { $gt: 0 };
  filter.$and = conditions;

  const page = parseInteger(options.page, 'page', 1, 1, 1000000);
  const limit = parseInteger(options.limit, 'limit', 12, 1, 48);
  const sortOptions: Record<typeof options.sort, Record<string, 1 | -1>> = {
    upcoming: { dateTime: 1, _id: 1 },
    newest: { createdAt: -1, _id: -1 },
    'price-asc': { ticketPrice: 1, dateTime: 1 },
    'price-desc': { ticketPrice: -1, dateTime: 1 },
    seats: { availableSeats: -1, dateTime: 1 }
  };
  const sort = sortOptions[options.sort];
  const [events, total] = await Promise.all([
    Event.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Event.countDocuments(filter)
  ]);
  return { events, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function listEventCategories() {
  const approvedOrganizerIds = await Organizer.find({ status: 'approved' }).distinct('_id');
  return Event.aggregate<{ _id: string; count: number }>([
    {
      $match: {
        dateTime: { $gt: new Date() },
        $or: [
          { organizerId: { $exists: false } },
          { organizerId: { $in: approvedOrganizerIds } }
        ]
      }
    },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } }
  ]);
}

export async function getPublicEvent(id: string) {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid event ID.', 'INVALID_ID');
  const event = await Event.findOne({ _id: id, dateTime: { $gt: new Date() } }).lean();
  if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  if (event.organizerId) {
    const organizer = await Organizer.findOne({ _id: event.organizerId, status: 'approved' })
      .select('name organizationName description')
      .lean();
    if (!organizer) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
    return { ...event, organizer: { name: organizer.name, organizationName: organizer.organizationName, description: organizer.description } };
  }
  return { ...event, organizer: { name: 'Gather Events', organizationName: 'Gather' } };
}

export async function updateEvent(id: string, input: unknown, actor: AuthUser, posterUrl?: string) {
  const filter = eventOwnershipFilter(id, actor);
  const data = parse(eventUpdateSchema, input);
  if (!Object.keys(data).length && !posterUrl) throw new HttpError(400, 'Provide at least one event field to update.', 'EMPTY_UPDATE');
  if (data.totalSeats !== undefined || data.availableSeats !== undefined) {
    const current = await Event.findOne(filter);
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
    const event = await Event.findOneAndUpdate(filter, update, { new: true, runValidators: true });
    if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
    return event;
  } catch (error) {
    return duplicateCode(error);
  }
}

export async function deleteEvent(id: string, actor: AuthUser) {
  const filter = eventOwnershipFilter(id, actor);
  const event = await Event.findOne(filter);
  if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  if (await Booking.exists({ event: event._id, status: 'confirmed' })) {
    throw new HttpError(409, 'An event with confirmed bookings cannot be deleted.', 'EVENT_HAS_BOOKINGS');
  }
  await event.deleteOne();
  return event;
}

export async function addSeats(id: string, seats: unknown, actor: AuthUser) {
  const filter = eventOwnershipFilter(id, actor);
  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) throw new HttpError(400, 'seats must be a positive whole number.', 'VALIDATION_ERROR');
  const event = await Event.findOneAndUpdate(filter, { $inc: { totalSeats: seats, availableSeats: seats } }, { new: true, runValidators: true });
  if (!event) throw new HttpError(404, 'Event not found.', 'EVENT_NOT_FOUND');
  return event;
}

function eventOwnershipFilter(id: string, actor: AuthUser) {
  if (!Types.ObjectId.isValid(id)) throw new HttpError(400, 'Invalid event ID.', 'INVALID_ID');
  return actor.role === 'organizer'
    ? { _id: new Types.ObjectId(id), organizerId: new Types.ObjectId(actor.id) }
    : { _id: new Types.ObjectId(id) };
}

function parseDate(value: unknown, field: string): Date {
  const date = new Date(String(value));
  if (!Number.isFinite(date.getTime())) throw new HttpError(400, `${field} must be a valid date.`, 'INVALID_FILTER');
  if (field === 'to' && /^\d{4}-\d{2}-\d{2}$/.test(String(value))) date.setUTCHours(23, 59, 59, 999);
  return date;
}

function parseNumber(value: unknown, field: string): number {
  const parsed = typeof value === 'string' && value.trim() ? Number(value) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < 0) throw new HttpError(400, `${field} must be a non-negative number.`, 'INVALID_FILTER');
  return parsed;
}

function parseInteger(value: unknown, field: string, fallback: number, min: number, max: number) {
  if (value === undefined) return fallback;
  const parsed = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : Number.NaN;
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new HttpError(400, `${field} must be a whole number between ${min} and ${max}.`, 'INVALID_FILTER');
  }
  return parsed;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
