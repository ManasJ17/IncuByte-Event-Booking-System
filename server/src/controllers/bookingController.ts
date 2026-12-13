import { Response } from 'express';
import { AuthRequest } from '../types';
import * as bookingService from '../services/bookingService';

function getId(req: AuthRequest) {
  const id = req.params.id;
  return Array.isArray(id) ? id[0] : id;
}

export async function mine(req: AuthRequest, res: Response) {
  res.json({ success: true, data: { bookings: await bookingService.getUserBookings(req.user!.id) } });
}

export async function ticket(req: AuthRequest, res: Response) {
  res.json({ success: true, data: await bookingService.getUserBookingTicket(getId(req), req.user!.id) });
}

export async function cancel(req: AuthRequest, res: Response) {
  const booking = await bookingService.cancelBooking(getId(req), req.user!.id);
  res.json({ success: true, data: { booking } });
}
