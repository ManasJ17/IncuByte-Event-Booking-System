import type {
  AdminDashboardData, ApiResponse, BookingItem, BookingTicket, EventCategoryCount, EventItem,
  CustomerProfile, EventSearchResult, OrganizerDashboardData, OrganizerItem, User
} from '../types';

const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');
const tokenKey = 'gather_access_token';

export class ApiError extends Error {
  constructor(message: string, public readonly status = 0) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = localStorage.getItem(tokenKey);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (!(options.body instanceof FormData) && options.body !== undefined) headers.set('Content-Type', 'application/json');
  let response: Response;
  try {
    response = await fetch(`${apiBase}${path}`, { ...options, headers });
  } catch {
    throw new ApiError('Unable to connect to the server. Please try again.');
  }
  const body = await response.json().catch(() => null) as ApiResponse<T> | null;
  if (response.status === 401) {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem('gather_user');
    window.dispatchEvent(new CustomEvent('gather:session-expired'));
  }
  if (!response.ok || !body?.success) {
    throw new ApiError(body?.error?.message || 'The request could not be completed.', response.status);
  }
  return body.data;
}

export const api = {
  register: (input: { name: string; email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(input) }),
  login: (input: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  organizerRegister: (input: { name: string; organizationName: string; email: string; phone: string; password: string; description?: string }) =>
    request<{ organizer: OrganizerItem }>('/organizer/auth/register', { method: 'POST', body: JSON.stringify(input) }),
  organizerLogin: (input: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/organizer/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  profile: () => request<{ profile: CustomerProfile }>('/profile').then((result) => result.profile),
  updateProfile: (input: { name: string; phone: string }) =>
    request<{ profile: CustomerProfile }>('/profile', { method: 'PUT', body: JSON.stringify(input) }).then((result) => result.profile),
  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    request<{ changed: boolean }>('/profile/password', { method: 'PUT', body: JSON.stringify(input) }),
  events: (params = '') =>
    request<{ events: EventItem[] }>(`/events${params ? `/search?${params}` : ''}`).then((result) => result.events),
  discoverEvents: (params = '') =>
    request<EventSearchResult>(`/events/search${params ? `?${params}` : ''}`),
  eventCategories: () =>
    request<{ categories: EventCategoryCount[] }>('/events/categories').then((result) => result.categories),
  eventDetails: (id: string) =>
    request<{ event: EventItem }>(`/events/${encodeURIComponent(id)}`).then((result) => result.event),
  createEvent: (form: FormData) =>
    request<{ event: EventItem }>('/events', { method: 'POST', body: form }).then((result) => result.event),
  updateEvent: (id: string, form: FormData) =>
    request<{ event: EventItem }>(`/events/${id}`, { method: 'PUT', body: form }).then((result) => result.event),
  deleteEvent: (id: string) =>
    request<{ event: EventItem }>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: string, seats: number) =>
    request<{ event: EventItem }>(`/events/${id}/add-seats`, { method: 'POST', body: JSON.stringify({ seats }) }),
  book: (id: string, tickets: number) =>
    request<{ booking: BookingItem }>(`/events/${id}/book`, { method: 'POST', body: JSON.stringify({ tickets }) }),
  bookings: () => request<{ bookings: BookingItem[] }>('/bookings/me').then((result) => result.bookings),
  bookingTicket: (id: string) => request<BookingTicket>(`/bookings/${encodeURIComponent(id)}/ticket`),
  cancelBooking: (id: string) =>
    request<{ booking: BookingItem }>(`/bookings/${id}/cancel`, { method: 'POST' }).then((result) => result.booking),
  organizerDashboard: () => request<OrganizerDashboardData>('/organizer/dashboard'),
  organizerEvents: () => request<{ events: EventItem[] }>('/organizer/events').then((result) => result.events),
  organizerBookings: () => request<{ bookings: BookingItem[] }>('/organizer/bookings').then((result) => result.bookings),
  createOrganizerEvent: (form: FormData) =>
    request<{ event: EventItem }>('/organizer/events', { method: 'POST', body: form }).then((result) => result.event),
  updateOrganizerEvent: (id: string, form: FormData) =>
    request<{ event: EventItem }>(`/organizer/events/${id}`, { method: 'PUT', body: form }).then((result) => result.event),
  deleteOrganizerEvent: (id: string) =>
    request<{ event: EventItem }>(`/organizer/events/${id}`, { method: 'DELETE' }),
  addOrganizerSeats: (id: string, seats: number) =>
    request<{ event: EventItem }>(`/organizer/events/${id}/add-seats`, { method: 'POST', body: JSON.stringify({ seats }) }),
  adminDashboard: () => request<AdminDashboardData>('/admin/dashboard'),
  adminOrganizers: (pendingOnly = false) =>
    request<{ organizers: OrganizerItem[] }>(`/admin/organizers${pendingOnly ? '/pending' : ''}`).then((result) => result.organizers),
  updateOrganizerStatus: (id: string, action: 'approve' | 'reject' | 'suspend' | 'activate') =>
    request<{ organizer: OrganizerItem }>(`/admin/organizers/${id}/${action}`, { method: 'PUT' }).then((result) => result.organizer)
};

export { tokenKey };
