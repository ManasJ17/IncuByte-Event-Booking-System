export type Role = 'user' | 'admin';
export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  _id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  totalSeats: number;
  availableSeats: number;
  posterUrl?: string;
}

export interface BookingItem {
  _id: string;
  event: EventItem | string;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { code: string; message: string };
}
