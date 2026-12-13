export type Role = 'user' | 'admin' | 'organizer';
export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  organizationName?: string;
  phone?: string;
  createdAt?: string;
  status?: 'pending' | 'approved' | 'rejected' | 'suspended';
}

export interface CustomerProfile extends User {
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerItem {
  _id: string;
  name: string;
  organizationName: string;
  email: string;
  phone: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  createdAt: string;
}

export interface DashboardBooking {
  _id: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event?: { _id: string; name: string; venue: string; dateTime: string };
  customer?: { _id: string; name: string; email: string };
}

export interface OrganizerDashboardData {
  totalEvents: number;
  upcomingEvents: number;
  confirmedBookings: number;
  ticketsSold: number;
  revenue: number;
  recentBookings: DashboardBooking[];
  eventSales: Array<{
    eventId: string;
    eventCode: string;
    name: string;
    dateTime: string;
    ticketsSold: number;
    revenue: number;
    bookings: number;
  }>;
}

export interface AdminDashboardData {
  totalCustomers: number;
  totalOrganizers: number;
  pendingOrganizers: number;
  approvedOrganizers: number;
  totalEvents: number;
  confirmedBookings: number;
  ticketsSold: number;
  revenue: number;
  recentBookings: DashboardBooking[];
  topOrganizers: Array<{
    _id: string;
    name: string;
    organizationName: string;
    email: string;
    status: string;
    confirmedBookings: number;
    ticketsSold: number;
    revenue: number;
  }>;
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
  organizer?: { name: string; organizationName: string; description?: string } | null;
}

export interface EventSearchResult {
  events: EventItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface EventCategoryCount {
  _id: string;
  count: number;
}

export interface BookingItem {
  _id: string;
  confirmationId: string;
  event: EventItem | string;
  user?: { _id: string; name: string; email: string };
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface BookingTicket {
  booking: BookingItem;
  confirmationId: string;
  customer: { name: string; email: string };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: { code: string; message: string };
}
