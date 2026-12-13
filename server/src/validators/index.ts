import { z } from 'zod';
import { EVENT_CATEGORIES } from '../models/Event';

const nonEmpty = (max: number) => z.string().trim().min(1).max(max);

export const registerSchema = z.object({
  name: nonEmpty(100).min(2),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128).regex(/[A-Za-z]/).regex(/[0-9]/)
}).strict();

export const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128)
}).strict();

export const profileUpdateSchema = z.object({
  name: nonEmpty(100).min(2).optional(),
  phone: z.string().trim().max(30).regex(/^[+0-9().\-\s]*$/).optional()
}).strict().refine((value) => value.name !== undefined || value.phone !== undefined, {
  message: 'Provide a name or phone number to update.'
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8).max(128).regex(/[A-Za-z]/).regex(/[0-9]/)
}).strict();

export const organizerRegisterSchema = z.object({
  name: nonEmpty(100).min(2),
  organizationName: nonEmpty(150).min(2),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30).regex(/^[+0-9().\-\s]+$/),
  password: z.string().min(8).max(128).regex(/[A-Za-z]/).regex(/[0-9]/),
  description: z.string().trim().max(2000).optional()
}).strict();

const eventBaseSchema = z.object({
  eventCode: nonEmpty(40).regex(/^[A-Za-z0-9_-]+$/),
  name: nonEmpty(160).min(2),
  description: z.string().trim().min(1).max(5000),
  venue: nonEmpty(200),
  category: nonEmpty(50).transform((value) => value.toLowerCase()),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().finite().min(0),
  totalSeats: z.coerce.number().int().min(0),
  availableSeats: z.coerce.number().int().min(0).optional()
}).strict();

function validateEvent(data: { category?: string; totalSeats?: number; availableSeats?: number }, ctx: z.RefinementCtx) {
  if (data.availableSeats !== undefined && data.totalSeats !== undefined && data.availableSeats > data.totalSeats) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['availableSeats'], message: 'Available seats cannot exceed total seats.' });
  }
  if (data.category && !EVENT_CATEGORIES.includes(data.category as typeof EVENT_CATEGORIES[number]) && !/^[a-z][a-z0-9 -]{1,48}$/.test(data.category)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['category'], message: 'Category must be a valid category name.' });
  }
}

export const eventSchema = eventBaseSchema.superRefine(validateEvent);

export const eventUpdateSchema = eventBaseSchema.partial().strict().superRefine(validateEvent);
export const eventDiscoveryQuerySchema = z.object({
  q: z.string().trim().max(160).optional(),
  name: z.string().trim().max(160).optional(),
  location: z.string().trim().max(200).optional(),
  venue: z.string().trim().max(200).optional(),
  category: z.string().trim().max(50).optional(),
  from: z.string().trim().max(40).optional(),
  to: z.string().trim().max(40).optional(),
  minPrice: z.string().trim().max(30).optional(),
  maxPrice: z.string().trim().max(30).optional(),
  availableOnly: z.enum(['true', 'false']).optional(),
  sort: z.enum(['upcoming', 'newest', 'price-asc', 'price-desc', 'seats']).default('upcoming'),
  page: z.string().trim().max(10).optional(),
  limit: z.string().trim().max(10).optional()
}).passthrough();
export const ticketsSchema = z.object({ tickets: z.number().int().min(1) }).strict();
export const seatsSchema = z.object({ seats: z.number().int().min(1) }).strict();

export function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const message = result.error.issues.map((issue) => `${issue.path.join('.') || 'input'}: ${issue.message}`).join('; ');
    throw Object.assign(new Error(message), { statusCode: 400, code: 'VALIDATION_ERROR' });
  }
  return result.data;
}
