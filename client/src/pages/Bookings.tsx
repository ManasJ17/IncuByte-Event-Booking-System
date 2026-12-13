import { useEffect, useState } from 'react';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import type { BookingItem, EventItem } from '../types';

function getEvent(event: EventItem | string): EventItem | null {
  return typeof event === 'string' ? null : event;
}

export default function Bookings() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try { setBookings(await api.bookings()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load bookings.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function cancel(booking: BookingItem) {
    try {
      await api.cancelBooking(booking._id);
      setNotice('Your booking was cancelled and the seats have been released.');
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not cancel booking.'); }
  }

  return <section>
    <p className="eyebrow">YOUR PLANS</p><h1 className="page-title">My tickets<span className="text-orange-400">.</span></h1>
    {notice && <p role="status" className="notice-success mt-5">{notice}</p>}
    {error && <p role="alert" className="notice-error mt-5">{error}</p>}
    {loading ? <div className="mt-7 space-y-4">{[1, 2].map((item) => <div key={item} className="skeleton-row" />)}</div> :
      bookings.length ? <div className="mt-7 space-y-4">{bookings.map((booking) => {
        const event = getEvent(booking.event);
        const eligible = booking.status === 'confirmed' && event && new Date(event.dateTime).getTime() > Date.now();
        return <article key={booking._id} className="booking-row">
          <div className="booking-date">{event ? new Date(event.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : <Ticket size={20} />}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-lg font-bold text-white">{event?.name || 'Event details unavailable'}</h2><span className={`status-pill ${booking.status}`}>{booking.status}</span></div>
            <p className="mt-1 font-mono text-[11px] tracking-wide text-orange-200">{booking.confirmationId || 'Booking confirmation pending'}</p>
            {event && <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400"><MapPin size={14} />{event.venue}</p>}
            <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><CalendarDays size={13} />Booked {new Date(booking.bookedAt).toLocaleDateString()}</p>
          </div>
          <div className="hidden text-right sm:block"><p className="font-semibold text-white">{booking.tickets} ticket{booking.tickets !== 1 ? 's' : ''}</p><p className="mt-1 text-sm text-slate-400">${booking.totalPrice.toFixed(2)}</p></div>
          <div className="flex flex-col gap-2">
            <Link to={`/bookings/${booking._id}/ticket`} className="button-quiet !py-2 text-xs"><Ticket size={14} /> View ticket</Link>
            {eligible && <button className="button-quiet text-rose-300 hover:bg-rose-400/10" onClick={() => void cancel(booking)}>Cancel</button>}
          </div>
        </article>;
      })}</div> : <div className="empty-panel mt-7"><span className="empty-icon"><Ticket /></span><h3>No tickets yet</h3><p>Your next great story is waiting. Explore events and find your people.</p></div>}
  </section>;
}
