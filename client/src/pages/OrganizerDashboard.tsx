import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CalendarDays, DollarSign, Pencil, Plus, Ticket, Trash2, Upload, Users } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { EventItem, OrganizerDashboardData } from '../types';

type EventForm = {
  eventCode: string; name: string; description: string; venue: string; category: string;
  dateTime: string; ticketPrice: string; totalSeats: string;
};
const emptyForm: EventForm = { eventCode: '', name: '', description: '', venue: '', category: 'concert', dateTime: '', ticketPrice: '', totalSeats: '' };
const currency = (amount: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<OrganizerDashboardData | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [poster, setPoster] = useState<File | null>(null);
  const [extraSeats, setExtraSeats] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setError('');
    try {
      const [summary, managedEvents] = await Promise.all([api.organizerDashboard(), api.organizerEvents()]);
      setDashboard(summary);
      setEvents(managedEvents);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load organizer dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  function startEditing(event: EventItem) {
    setEditing(event._id);
    setPoster(null);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      description: event.description,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      totalSeats: String(event.totalSeats)
    });
    document.getElementById('organizer-event-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function saveEvent(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      data.set(key, key === 'ticketPrice' || key === 'totalSeats' ? String(Number(value)) : value);
    });
    if (poster) data.set('poster', poster);
    try {
      if (editing) await api.updateOrganizerEvent(editing, data);
      else await api.createOrganizerEvent(data);
      setNotice(editing ? 'Event updated.' : 'Event published.');
      setForm(emptyForm);
      setEditing(null);
      setPoster(null);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save event.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteEvent(event: EventItem) {
    if (!window.confirm(`Delete "${event.name}"?`)) return;
    try {
      await api.deleteOrganizerEvent(event._id);
      setNotice('Event deleted.');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not delete event.');
    }
  }

  async function addSeats(event: EventItem) {
    const seats = Number(extraSeats[event._id]);
    try {
      await api.addOrganizerSeats(event._id, seats);
      setExtraSeats((current) => ({ ...current, [event._id]: '' }));
      setNotice(`${seats} seats added to ${event.name}.`);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not add seats.');
    }
  }

  return <section>
    <p className="eyebrow">ORGANIZER WORKSPACE</p>
    <h1 className="page-title">Welcome, {user?.name.split(' ')[0]}<span className="text-orange-400">.</span></h1>
    <p className="mt-2 text-slate-400">{user?.organizationName} · Your events, audience, and ticket sales in one place.</p>
    {notice && <p className="notice-success mt-5" role="status">{notice}</p>}
    {error && <p className="notice-error mt-5" role="alert">{error}</p>}

    {loading ? <div className="metric-grid mt-7">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton-row" />)}</div> : dashboard && <>
      <div className="metric-grid mt-7">
        <Metric label="All events" value={dashboard.totalEvents} icon={<CalendarDays />} />
        <Metric label="Upcoming" value={dashboard.upcomingEvents} icon={<ArrowUpRight />} />
        <Metric label="Tickets sold" value={dashboard.ticketsSold} icon={<Ticket />} />
        <Metric label="Confirmed revenue" value={currency(dashboard.revenue)} icon={<DollarSign />} />
      </div>
      <div className="dashboard-columns mt-7">
        <section className="panel-card">
          <div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">PERFORMANCE</p><h2 className="mt-1 text-xl font-bold text-white">Sales by event</h2></div><span className="text-sm text-slate-400">{dashboard.confirmedBookings} confirmed bookings</span></div>
          {dashboard.eventSales.length ? <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Event</th><th>Tickets</th><th>Bookings</th><th>Revenue</th></tr></thead><tbody>
            {dashboard.eventSales.map((sale) => <tr key={sale.eventId}><td><strong>{sale.name}</strong><small>{new Date(sale.dateTime).toLocaleDateString()}</small></td><td>{sale.ticketsSold}</td><td>{sale.bookings}</td><td>{currency(sale.revenue)}</td></tr>)}
          </tbody></table></div> : <p className="py-10 text-center text-sm text-slate-500">Confirmed ticket sales will appear here.</p>}
        </section>
        <section className="panel-card">
          <div className="mb-4"><p className="eyebrow">LATEST ACTIVITY</p><h2 className="mt-1 text-xl font-bold text-white">Recent bookings</h2></div>
          {dashboard.recentBookings.length ? <div className="activity-list">{dashboard.recentBookings.map((booking) => <div key={booking._id} className="activity-item">
            <span className="activity-icon"><Ticket size={17} /></span>
            <div className="min-w-0 flex-1"><strong>{booking.customer?.name || 'Customer'}</strong><p>{booking.event?.name || 'Event'} · {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'}</p></div>
            <div className="text-right"><strong>{currency(booking.totalPrice)}</strong><small className={`status-pill ${booking.status}`}>{booking.status}</small></div>
          </div>)}</div> : <p className="py-10 text-center text-sm text-slate-500">Bookings for your events will appear here.</p>}
        </section>
      </div>
    </>}

    <div className="mb-4 mt-11 flex flex-wrap items-end justify-between gap-3">
      <div><p className="eyebrow">YOUR LINEUP</p><h2 className="mt-1 text-2xl font-extrabold text-white">Manage events</h2></div>
      <a href="#organizer-event-form" className="button-primary"><Plus size={16} /> Create event</a>
    </div>
    <div className="admin-layout">
      <form id="organizer-event-form" onSubmit={(event) => void saveEvent(event)} className="panel-card space-y-4">
        <div><p className="eyebrow">{editing ? 'UPDATE YOUR LISTING' : 'NEW EXPERIENCE'}</p><h3 className="mt-1 text-xl font-bold text-white">{editing ? 'Edit event' : 'Create an event'}</h3></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Event code" value={form.eventCode} onChange={(eventCode) => setForm({ ...form, eventCode })} required />
          <Field label="Event name" value={form.name} onChange={(name) => setForm({ ...form, name })} required />
          <Field label="Venue" value={form.venue} onChange={(venue) => setForm({ ...form, venue })} required />
          <label className="field-label">Category<select className="input-field mt-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>technology</option><option>music</option><option>sports</option><option>business</option><option>education</option><option>entertainment</option><option>concert</option><option>conference</option><option>theatre</option></select></label>
          <Field label="Date & time" type="datetime-local" value={form.dateTime} onChange={(dateTime) => setForm({ ...form, dateTime })} required />
          <Field label="Ticket price ($)" type="number" min="0" step="0.01" value={form.ticketPrice} onChange={(ticketPrice) => setForm({ ...form, ticketPrice })} required />
          <Field label="Total seats" type="number" min="0" step="1" value={form.totalSeats} onChange={(totalSeats) => setForm({ ...form, totalSeats })} required />
        </div>
        <label className="field-label">Description<textarea className="input-field mt-2 min-h-24 resize-y" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required maxLength={5000} /></label>
        <label className="upload-field"><Upload size={17} /><span>{poster ? poster.name : 'Add a poster (JPEG, PNG or WebP)'}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPoster(event.target.files?.[0] || null)} /></label>
        <div className="flex gap-2"><button disabled={busy} className="button-primary flex-1">{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish event'}</button>{editing && <button type="button" className="button-quiet" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel</button>}</div>
      </form>
      <div className="space-y-3">
        {events.length ? events.map((event) => <article key={event._id} className="admin-event">
          <div className="min-w-0 flex-1"><p className="truncate font-bold text-white">{event.name}</p><p className="mt-1 text-xs text-slate-400">{event.venue} · {event.availableSeats}/{event.totalSeats} seats</p><p className="mt-1 text-xs text-orange-200">{currency(event.ticketPrice)} · {new Date(event.dateTime).toLocaleDateString()}</p></div>
          <button className="icon-button" aria-label={`Edit ${event.name}`} onClick={() => startEditing(event)}><Pencil size={15} /></button>
          <button className="icon-button text-rose-300" aria-label={`Delete ${event.name}`} onClick={() => void deleteEvent(event)}><Trash2 size={15} /></button>
          <div className="flex w-full items-center gap-2 border-t border-white/10 pt-3"><Users size={15} className="text-slate-500" /><input className="input-field !py-2" aria-label={`Seats to add for ${event.name}`} placeholder="Seats to add" type="number" min="1" step="1" value={extraSeats[event._id] || ''} onChange={(input) => setExtraSeats({ ...extraSeats, [event._id]: input.target.value })} /><button className="button-quiet !py-2" onClick={() => void addSeats(event)}>Add seats</button></div>
        </article>) : <div className="empty-panel"><span className="empty-icon"><CalendarDays /></span><h3>No events yet</h3><p>Create your first event to start selling tickets.</p></div>}
      </div>
    </div>
  </section>;
}

function Metric({ label, value, icon }: { label: string; value: string | number; icon: ReactNode }) {
  return <article className="metric-card"><span className="metric-icon">{icon}</span><p>{label}</p><strong>{value}</strong></article>;
}

function Field({ label, value, onChange, type = 'text', ...props }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; min?: string; step?: string }) {
  return <label className="field-label">{label}<input className="input-field mt-2" type={type} value={value} onChange={(event) => onChange(event.target.value)} {...props} /></label>;
}
