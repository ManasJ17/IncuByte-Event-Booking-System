import { Request, Response } from 'express';
import { AuthRequest } from '../types';
import * as analyticsService from '../services/analyticsService';
import * as bookingService from '../services/bookingService';
import * as eventService from '../services/eventService';
import * as organizerAuthService from '../services/organizerAuthService';

export async function register(req: Request, res: Response) {
  res.status(201).json({ success: true, data: await organizerAuthService.register(req.body) });
}

export async function login(req: Request, res: Response) {
  res.json({ success: true, data: await organizerAuthService.login(req.body) });
}

export async function dashboard(req: AuthRequest, res: Response) {
  res.json({ success: true, data: await analyticsService.getOrganizerDashboard(req.user!.id) });
}

export async function events(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { events: await eventService.listOrganizerEvents(req.user!.id) } });
}

export async function bookings(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { bookings: await bookingService.getOrganizerBookings(req.user!.id) } });
}
