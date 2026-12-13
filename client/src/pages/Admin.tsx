import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Upload, Users } from 'lucide-react';
import { api } from '../services/api';
import type { EventItem } from '../types';

type EventForm = {
  eventCode: string; name: string; description: string; venue: string; category: string;
  dateTime: string; ticketPrice: string; totalSeats: string;
};
const empty: EventForm = { eventCode: '', name: '', description: '', venue: '', category: 'concert', dateTime: '', ticketPrice: '', totalSeats: '' };

export default function Admin() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventForm>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const [poster, setPoster] = useState<File | null>(null);
  const [seats, setSeats] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setEvents(await api.events()); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not load events.'); }
  }
  useEffect(() => { void load(); }, []);

  function edit(event: EventItem) {
    setEditing(event._id);
    setPoster(null);
    setForm({ eventCode: event.eventCode, name: event.name, description: event.description, venue: event.venue, category: event.category, dateTime: new Date(event.dateTime).toISOString().slice(0, 16), ticketPrice: String(event.ticketPrice), totalSeats: String(event.totalSeats) });
    document.getElementById('event-form')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.set(key, key === 'ticketPrice' || key === 'totalSeats' ? String(Number(value)) : value));
    if (poster) data.set('poster', poster);
    try {
      if (editing) await api.updateEvent(editing, data);
      else await api.createEvent(data);
      setNotice(editing ? 'Event updated.' : 'Event created.');
      setForm(empty);
      setEditing(null);
      setPoster(null);
      await load();
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save event.'); }
    finally { setBusy(false); }
  }

  async function remove(event: EventItem) {
    if (!window.confirm(`Delete "${event.name}"?`)) return;
    try { await api.deleteEvent(event._id); setNotice('Event deleted.'); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not delete event.'); }
  }

  async function addSeats(event: EventItem) {
    const amount = Number(seats[event._id]);
    try { await api.addSeats(event._id, amount); setSeats((current) => ({ ...current, [event._id]: '' })); setNotice(`${amount} seats added.`); await load(); }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not add seats.'); }
  }

  return <section>
    <p className="eyebrow">BACKSTAGE</p><h1 className="page-title">Event manager<span className="text-orange-400">.</span></h1>
    <p className="mt-2 max-w-xl text-slate-400">Keep the calendar fresh. Create experiences, manage capacity, and make sure every detail is ready for showtime.</p>
    {notice && <p className="notice-success mt-5" role="status">{notice}</p>}{error && <p className="notice-error mt-5" role="alert">{error}</p>}
    <div className="admin-layout mt-8">
      <form id="event-form" onSubmit={(e) => void submit(e)} className="panel-card space-y-4">
        <div className="flex items-center justify-between"><div><p className="eyebrow">{editing ? 'MAKE IT BETTER' : 'ADD TO THE LINEUP'}</p><h2 className="mt-1 text-xl font-bold text-white">{editing ? 'Edit event' : 'Create event'}</h2></div><Plus className="text-orange-300" /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Event code" value={form.eventCode} onChange={(value) => setForm({ ...form, eventCode: value })} required />
          <Field label="Event name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required />
          <Field label="Venue" value={form.venue} onChange={(value) => setForm({ ...form, venue: value })} required />
          <label className="field-label">Category<select className="input-field mt-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>technology</option><option>music</option><option>sports</option><option>business</option><option>education</option><option>entertainment</option><option>concert</option><option>conference</option><option>theatre</option></select></label>
          <Field label="Date & time" type="datetime-local" value={form.dateTime} onChange={(value) => setForm({ ...form, dateTime: value })} required />
          <Field label="Ticket price ($)" type="number" min="0" step="0.01" value={form.ticketPrice} onChange={(value) => setForm({ ...form, ticketPrice: value })} required />
          <Field label="Total seats" type="number" min="0" step="1" value={form.totalSeats} onChange={(value) => setForm({ ...form, totalSeats: value })} required />
        </div>
        <label className="field-label">Description<textarea className="input-field mt-2 min-h-24 resize-y" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required maxLength={5000} /></label>
        <label className="upload-field"><Upload size={17} /><span>{poster ? poster.name : 'Add an event poster (JPEG, PNG or WebP)'}</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPoster(e.target.files?.[0] || null)} /></label>
        <div className="flex gap-2"><button disabled={busy} className="button-primary flex-1 justify-center">{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish event'}</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(empty); }} className="button-quiet">Cancel</button>}</div>
      </form>
      <div>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold text-white">Published events</h2><span className="text-sm text-slate-500">{events.length} total</span></div>
        <div className="space-y-3">{events.map((event) => <article key={event._id} className="admin-event">
          <div className="min-w-0 flex-1"><p className="truncate font-bold text-white">{event.name}</p><p className="mt-1 text-xs text-slate-400">{event.venue} · {event.availableSeats}/{event.totalSeats} seats</p><p className="mt-1 text-xs text-orange-200">${event.ticketPrice.toFixed(2)} · {new Date(event.dateTime).toLocaleDateString()}</p></div>
          <button className="icon-button" aria-label={`Edit ${event.name}`} onClick={() => edit(event)}><Pencil size={15} /></button>
          <button className="icon-button text-rose-300" aria-label={`Delete ${event.name}`} onClick={() => void remove(event)}><Trash2 size={15} /></button>
          <div className="flex w-full items-center gap-2 border-t border-white/10 pt-3"><Users size={15} className="text-slate-500" /><input className="input-field !py-2" placeholder="Seats to add" aria-label={`Seats to add for ${event.name}`} type="number" min="1" step="1" value={seats[event._id] || ''} onChange={(e) => setSeats({ ...seats, [event._id]: e.target.value })} /><button className="button-quiet !py-2" onClick={() => void addSeats(event)}>Add seats</button></div>
        </article>)}</div>
      </div>
    </div>
  </section>;
}

function Field({ label, value, onChange, type = 'text', ...props }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; min?: string; step?: string }) {
  return <label className="field-label">{label}<input className="input-field mt-2" type={type} value={value} onChange={(e) => onChange(e.target.value)} {...props} /></label>;
}
