import { useState } from 'react';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { EventItem } from '../types';

const apiOrigin = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace(/\/api\/?$/, '');

export default function EventCard({ event, onBooked }: { event: EventItem; onBooked: (bookingId: string, message: string) => void }) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const started = new Date(event.dateTime).getTime() <= Date.now();
  const disabled = event.availableSeats < 1 || started || busy;
  const poster = event.posterUrl ? (/^https?:\/\//i.test(event.posterUrl) ? event.posterUrl : `${apiOrigin}${event.posterUrl}`) : '';

  async function book() {
    if (!user) {
      setError('Sign in to book your tickets.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { booking } = await api.book(event._id, tickets);
      onBooked(booking._id, `${tickets} ticket${tickets > 1 ? 's' : ''} reserved for ${event.name}.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Booking failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="event-card group">
      <div className="event-art">
        {poster ? <img src={poster} alt={`${event.name} poster`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> :
          <div className={`event-art-fallback art-${event.category.replace(/[^a-z]/g, '')}`}><span>{event.category}</span><strong>{event.name.split(' ').map((word) => word[0]).join('').slice(0, 2)}</strong></div>}
        <span className="category-chip">{event.category}</span>
        {event.availableSeats <= 0 && <span className="sold-chip">Sold out</span>}
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.15em] text-orange-300">
          <CalendarDays size={14} /> {new Date(event.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
        <h2 className="mb-2 line-clamp-1 text-xl font-bold text-white"><Link to={`/events/${event._id}`} className="hover:text-orange-200">{event.name}</Link></h2>
        <p className="mb-4 flex items-center gap-2 text-sm text-slate-400"><MapPin size={15} />{event.venue}</p>
        {event.organizer && <p className="mb-3 text-xs text-slate-500">Presented by <span className="text-slate-300">{event.organizer.organizationName}</span></p>}
        <p className="mb-5 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">{event.description}</p>
        <div className="flex items-end justify-between border-t border-white/10 pt-4">
          <div><p className="text-xs text-slate-500">Starting at</p><p className="text-lg font-extrabold text-white">${event.ticketPrice.toFixed(2)} <span className="text-xs font-medium text-slate-500">/ ticket</span></p></div>
          <span className={`text-xs ${event.availableSeats < 6 ? 'text-amber-300' : 'text-slate-500'}`}>{event.availableSeats} left</span>
        </div>
        {!started && event.availableSeats > 0 && (
          <div className="mt-4 flex gap-2">
            <label className="sr-only" htmlFor={`tickets-${event._id}`}>Ticket quantity</label>
            <select id={`tickets-${event._id}`} value={tickets} onChange={(e) => setTickets(Number(e.target.value))} className="input-field w-[76px] !py-2">
              {Array.from({ length: Math.min(8, event.availableSeats) }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}
            </select>
            <button onClick={() => void book()} disabled={disabled} className="button-primary flex-1 !py-2.5"><Ticket size={16} />{busy ? 'Booking…' : `Book · $${(event.ticketPrice * tickets).toFixed(2)}`}</button>
          </div>
        )}
        <Link to={`/events/${event._id}`} className="mt-4 block text-center text-xs font-bold text-orange-300 hover:text-orange-200">Event details <span aria-hidden="true">→</span></Link>
        {started && <p className="mt-4 rounded-lg bg-slate-800 px-3 py-2 text-center text-xs text-slate-400">This event has started</p>}
        {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
      </div>
    </article>
  );
}
