import { useEffect, useState } from 'react';
import { ArrowDown, Search, SlidersHorizontal, X } from 'lucide-react';
import EventCard from '../components/EventCard';
import { api } from '../services/api';
import type { EventItem } from '../types';

export default function Home() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' });
  const [showFilters, setShowFilters] = useState(false);

  async function loadEvents(values = filters) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams(Object.entries(values).filter(([, value]) => value.trim()));
      setEvents(await api.events(params.toString()));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load events.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadEvents({ name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' }); }, []);

  function update(key: keyof typeof filters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    const empty = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
    setFilters(empty);
    void loadEvents(empty);
  }

  return (
    <div>
      <section className="hero-panel relative overflow-hidden">
        <div className="hero-glow" />
        <div className="relative max-w-3xl">
          <div className="eyebrow"><span className="pulse-dot" /> LIVE YOUR STORY</div>
          <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-[-.05em] text-white sm:text-7xl">Find your<br />next <span className="text-gradient">something.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">The best nights don't happen by accident. Discover the concerts, moments, and memories waiting around the corner.</p>
          <a href="#events" className="button-primary mt-8 inline-flex">Explore events <ArrowDown size={17} /></a>
        </div>
        <div className="hero-stamp" aria-hidden="true"><span>GOOD TIMES</span><strong>✳</strong><span>START HERE</span></div>
      </section>

      <section id="events" className="scroll-mt-24 pt-16 sm:pt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">THE GOOD STUFF</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Upcoming events<span className="text-orange-400">.</span></h2></div>
          <button onClick={() => setShowFilters((visible) => !visible)} className="button-quiet"><SlidersHorizontal size={16} /> Filters</button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void loadEvents(); }} className="search-bar">
          <Search size={19} className="shrink-0 text-slate-500" />
          <input value={filters.name} onChange={(e) => update('name', e.target.value)} placeholder="Search events, artists, experiences…" aria-label="Search events" />
          <button className="button-primary !px-5 !py-2.5">Search</button>
        </form>
        {showFilters && <div className="filter-grid mt-3">
          <input className="input-field" value={filters.venue} onChange={(e) => update('venue', e.target.value)} placeholder="Venue" aria-label="Venue" />
          <select className="input-field" value={filters.category} onChange={(e) => update('category', e.target.value)} aria-label="Category">
            <option value="">All categories</option><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option>
          </select>
          <input className="input-field" type="date" value={filters.from} onChange={(e) => update('from', e.target.value)} aria-label="From date" />
          <input className="input-field" type="date" value={filters.to} onChange={(e) => update('to', e.target.value)} aria-label="To date" />
          <input className="input-field" type="number" min="0" value={filters.minPrice} onChange={(e) => update('minPrice', e.target.value)} placeholder="Min price" aria-label="Minimum price" />
          <input className="input-field" type="number" min="0" value={filters.maxPrice} onChange={(e) => update('maxPrice', e.target.value)} placeholder="Max price" aria-label="Maximum price" />
          <button type="button" onClick={clearFilters} className="button-quiet"><X size={15} /> Clear</button>
        </div>}
        {notice && <div role="status" className="notice-success mt-5">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification">×</button></div>}
        {error && <div role="alert" className="notice-error mt-6"><span>Could not load events</span><span>{error}</span><button onClick={() => void loadEvents()} className="button-quiet mt-2">Try again</button></div>}
        {loading ? <div className="event-grid mt-7">{[1, 2, 3].map((id) => <div key={id} className="skeleton-card" />)}</div> :
          !error && (events.length ? <div className="event-grid mt-7">{events.map((event) => <EventCard key={event._id} event={event} onBooked={(message) => { setNotice(message); void loadEvents(); }} />)}</div> :
            <div className="empty-panel mt-7"><span className="empty-icon">✳</span><h3>No events found just yet</h3><p>Try changing your search, or check back soon for something new.</p><button className="button-quiet mt-4" onClick={clearFilters}>Clear filters</button></div>)}
      </section>
    </div>
  );
}
