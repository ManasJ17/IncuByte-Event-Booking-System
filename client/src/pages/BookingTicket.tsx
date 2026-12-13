import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Download, Mail, MapPin, Ticket, UserRound, XCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { downloadTicketPdf } from '../services/ticketPdf';
import type { BookingTicket, EventItem } from '../types';

function getEvent(value: BookingTicket['booking']['event']): EventItem | null {
  return value && typeof value === 'object' ? value : null;
}

export default function BookingTicketPage() {
  const { id = '' } = useParams();
  const [ticket, setTicket] = useState<BookingTicket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api.bookingTicket(id)
      .then((result) => { if (active) setTicket(result); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Could not load this ticket.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return <section className="mx-auto max-w-3xl"><div className="skeleton-row" /><p className="mt-4 text-center text-sm text-slate-400">Loading your booking confirmation…</p></section>;
  }

  if (error || !ticket) {
    return <section className="mx-auto max-w-2xl"><Link to="/bookings" className="button-quiet"><ArrowLeft size={16} /> My bookings</Link><div role="alert" className="notice-error mt-6">{error || 'Booking could not be found.'}</div></section>;
  }

  const { booking, customer, confirmationId } = ticket;
  const event = getEvent(booking.event);
  const cancelled = booking.status === 'cancelled';

  return <section className="ticket-page mx-auto max-w-3xl">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <Link to="/bookings" className="button-quiet"><ArrowLeft size={16} /> My bookings</Link>
      <button onClick={() => event && void downloadTicketPdf(ticket, event)} disabled={!event} className="button-primary"><Download size={17} /> Download ticket PDF</button>
    </div>
    <article className={`ticket-card ${cancelled ? 'ticket-cancelled' : ''}`}>
      <div className="ticket-header">
        <div className="flex items-center gap-3">
          <span className="brand-mark" aria-hidden="true">g</span>
          <div><p className="text-xl font-black tracking-tight text-white">gather<span className="text-orange-400">.</span></p><p className="mt-1 text-[10px] font-bold tracking-[.18em] text-slate-400">YOUR EVENT CONFIRMATION</p></div>
        </div>
        <span className={`ticket-status ${cancelled ? 'cancelled' : 'confirmed'}`}>{cancelled ? <XCircle size={15} /> : <CheckCircle2 size={15} />}{booking.status}</span>
      </div>
      <div className="ticket-main">
        <div className="ticket-intro"><p className="eyebrow">{cancelled ? 'BOOKING CANCELLED' : 'YOU’RE ON THE LIST'}</p><h1>{event?.name || 'Event details unavailable'}</h1><p className="ticket-reference">Booking ID <strong>{confirmationId}</strong></p></div>
        {cancelled && <div className="cancelled-banner"><XCircle size={18} /><div><strong>This booking has been cancelled.</strong><p>This confirmation is retained for your records and is not valid for event entry.</p></div></div>}
        {!event && <div role="alert" className="notice-error mt-5">Event details are no longer available. Your booking confirmation is still available for your records.</div>}
        {event && <>
          <div className="ticket-event-details">
            <Detail icon={<CalendarDays size={18} />} label="Date" value={new Date(event.dateTime).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} />
            <Detail icon={<Clock3 size={18} />} label="Time" value={new Date(event.dateTime).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} />
            <Detail icon={<MapPin size={18} />} label="Venue" value={event.venue} />
          </div>
          <div className="ticket-divider"><span /><i /><span /></div>
          <div className="ticket-customer"><div className="ticket-customer-icon"><UserRound size={18} /></div><div className="min-w-0 flex-1"><p className="ticket-label">TICKET HOLDER</p><p className="ticket-value">{customer.name}</p><p className="mt-1 flex items-center gap-1.5 truncate text-xs text-slate-400"><Mail size={12} />{customer.email}</p></div><div className="ticket-quantity"><Ticket size={17} /><strong>{booking.tickets}</strong><span>{booking.tickets === 1 ? 'ticket' : 'tickets'}</span></div></div>
          <div className="ticket-price-details">
            <div><span>Price per ticket</span><strong>{currency(booking.unitPriceAtBooking)}</strong></div>
            <div><span>Quantity</span><strong>× {booking.tickets}</strong></div>
            <div className="ticket-total"><span>Total amount</span><strong>{currency(booking.totalPrice)}</strong></div>
          </div>
        </>}
        <div className="ticket-booked-date">Booked {new Date(booking.bookedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} at {new Date(booking.bookedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</div>
      </div>
      <footer className="ticket-footer"><span>Keep this confirmation for your records.</span><span>{confirmationId}</span></footer>
    </article>
    {!cancelled && event && <p className="mt-4 text-center text-xs text-slate-500">Your booking is confirmed. Enjoy the event!</p>}
  </section>;
}

function Detail({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="ticket-detail"><span className="ticket-detail-icon">{icon}</span><div className="min-w-0"><p className="ticket-label">{label}</p><p className="ticket-value">{value}</p></div></div>;
}

function currency(value: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(value);
}
