import { Response } from 'express';
import { AuthRequest } from '../types';
import * as eventService from '../services/eventService';
import { storage } from '../services/storageService';

function getId(req: AuthRequest) {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
}

export async function list(req: AuthRequest, res: Response) {
  if (Object.keys(req.query).length) {
    res.json({ success: true, data: await eventService.searchEvents(req.query) });
    return;
  }
  res.json({ success: true, data: { events: await eventService.listEvents(req.user) } });
}

export async function search(req: AuthRequest, res: Response) {
  res.json({ success: true, data: await eventService.searchEvents(req.query) });
}

export async function categories(_req: AuthRequest, res: Response) {
  res.json({ success: true, data: { categories: await eventService.listEventCategories() } });
}

export async function details(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { event: await eventService.getPublicEvent(getId(req)) } });
}

export async function create(req: AuthRequest, res: Response) {
  const posterUrl = req.file ? await storage.save(req.file) : undefined;
  try {
    const event = await eventService.createEvent(req.body, req.user!, posterUrl);
    res.status(201).json({ success: true, data: { event } });
  } catch (error) {
    if (posterUrl) await storage.remove(posterUrl);
    throw error;
  }
}

export async function update(req: AuthRequest, res: Response) {
  const posterUrl = req.file ? await storage.save(req.file) : undefined;
  try {
    const event = await eventService.updateEvent(getId(req), req.body, req.user!, posterUrl);
    if (posterUrl && event.posterUrl !== posterUrl) await storage.remove(event.posterUrl || '');
    res.json({ success: true, data: { event } });
  } catch (error) {
    if (posterUrl) await storage.remove(posterUrl);
    throw error;
  }
}

export async function remove(req: AuthRequest, res: Response) {
  const event = await eventService.deleteEvent(getId(req), req.user!);
  if (event.posterUrl) await storage.remove(event.posterUrl);
  res.json({ success: true, data: { event } });
}

export async function addSeats(req: AuthRequest, res: Response) {
  const event = await eventService.addSeats(getId(req), req.body?.seats, req.user!);
  res.json({ success: true, data: { event } });
}

export async function book(req: AuthRequest, res: Response) {
  const booking = await (await import('../services/bookingService')).bookEvent(getId(req), req.user!.id, req.body);
  res.status(201).json({ success: true, data: { booking } });
}
