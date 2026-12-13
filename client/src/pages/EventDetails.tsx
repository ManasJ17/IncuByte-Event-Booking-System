import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Clock3, MapPin, Ticket, UsersRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { EventItem } from '../types';

const apiOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/, '');

export default function EventDetails() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');

  async function loadEvent() {
    setLoading(true);
    setError('');
    try {
      setEvent(await api.eventDetails(id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load this event.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadEvent(); }, [id]);

  async function book() {
    if (!event || user?.role !== 'user') return;
    setBookingError('');
    setBusy(true);
    try {
      const { booking } = await api.book(event._id, tickets);
      navigate(`/bookings/${booking._id}/ticket`);
    } catch (reason) {
      setBookingError(reason instanceof Error ? reason.message : 'Booking failed.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="event-detail-loading"><div className="skeleton-row" /><div className="skeleton-row" /></div>;
  if (error || !event) return <section className="empty-panel event-detail-empty"><span className="empty-icon">✳</span><h1>{error ? 'Event unavailable' : 'Event not found'}</h1><p>{error || 'This event may have ended or is no longer available.'}</p><Link to="/" className="button-quiet mt-5"><ArrowLeft size={15} /> Back to events</Link></section>;

  const poster = event.posterUrl ? (/^https?:\/\//i.test(event.posterUrl) ? event.posterUrl : `${apiOrigin}${event.posterUrl}`) : '';
  const soldOut = event.availableSeats < 1;
  const started = new Date(event.dateTime).getTime() <= Date.now();
  const quantityOptions = Math.max(1, Math.min(8, event.availableSeats));

  return <article className="event-detail-page">
    <Link to="/" className="event-back-link"><ArrowLeft size={15} /> All events</Link>
    <div className="event-detail-hero">
      {poster ? <img src={poster} alt={`${event.name} event banner`} /> : <div className={`event-detail-art art-${event.category.replace(/[^a-z]/g, '')}`}><span>{event.category}</span><strong>{event.name.split(' ').map((word) => word[0]).join('').slice(0, 3)}</strong></div>}
      <div className="event-detail-overlay" />
      <div className="event-detail-heading"><span className="category-chip">{event.category}</span><h1>{event.name}</h1><p><MapPin size={16} /> {event.venue}</p></div>
    </div>
    <div className="event-detail-layout">
      <section className="event-detail-copy">
        <p className="eyebrow">ABOUT THIS EVENT</p>
        <h2>Make a day of it<span className="text-orange-400">.</span></h2>
        <p className="event-description">{event.description}</p>
        <div className="event-facts">
          <div className="event-fact"><span><CalendarDays size={17} /></span><div><small>DATE</small><strong>{new Date(event.dateTime).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</strong></div></div>
          <div className="event-fact"><span><Clock3 size={17} /></span><div><small>TIME</small><strong>{new Date(event.dateTime).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</strong></div></div>
          <div className="event-fact"><span><MapPin size={17} /></span><div><small>VENUE</small><strong>{event.venue}</strong></div></div>
          <div className="event-fact"><span><UsersRound size={17} /></span><div><small>AVAILABILITY</small><strong>{soldOut ? 'Sold out' : `${event.availableSeats} seats available`}</strong></div></div>
        </div>
        <section className="event-organizer">
          <p className="eyebrow">PRESENTED BY</p>
          <h2>{event.organizer?.organizationName || 'Gather'}</h2>
          <p className="mt-1 text-sm text-slate-400">{event.organizer?.name || 'Gather Events'}</p>
          {event.organizer?.description && <p className="mt-3 text-sm leading-6 text-slate-400">{event.organizer.description}</p>}
        </section>
      </section>

      <aside className="event-booking-panel">
        <p className="eyebrow">YOUR NEXT PLAN</p>
        <p className="event-price">${event.ticketPrice.toFixed(2)}<span> / ticket</span></p>
        <p className={`event-availability ${event.availableSeats <= 8 && !soldOut ? 'limited' : ''}`}>{soldOut ? 'No tickets remaining' : `${event.availableSeats} tickets available`}</p>
        {!soldOut && !started && user?.role === 'user' && <>
          <label className="field-label mt-6">Tickets<select className="input-field mt-2" value={tickets} onChange={(change) => setTickets(Number(change.target.value))}>{Array.from({ length: quantityOptions }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? 'ticket' : 'tickets'}</option>)}</select></label>
          <div className="event-total"><span>Total</span><strong>${(event.ticketPrice * tickets).toFixed(2)}</strong></div>
          <button onClick={() => void book()} disabled={busy} className="button-primary mt-5 w-full"><Ticket size={16} />{busy ? 'Booking…' : 'Book tickets'}</button>
        </>}
        {!soldOut && !started && !user && <Link to="/login" className="button-primary mt-6 w-full"><Ticket size={16} />Sign in to book</Link>}
        {!soldOut && !started && user && user.role !== 'user' && <p className="mt-5 text-sm text-slate-400">Sign in with a customer account to book tickets.</p>}
        {started && <p className="mt-5 rounded-lg bg-slate-800 px-3 py-3 text-center text-sm text-slate-400">This event has started.</p>}
        {bookingError && <p role="alert" className="mt-4 text-sm text-rose-300">{bookingError}</p>}
        <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-5 text-slate-500">Your booking is confirmed immediately. You can view or download your ticket from My tickets.</p>
      </aside>
    </div>
  </article>;
}
