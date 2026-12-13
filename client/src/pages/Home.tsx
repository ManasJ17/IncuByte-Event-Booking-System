import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import EventCard from '../components/EventCard';
import { api } from '../services/api';
import type { EventCategoryCount, EventItem, EventSearchResult } from '../types';

type Filters = {
  q: string;
  location: string;
  category: string;
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
  availableOnly: boolean;
};

const emptyFilters: Filters = {
  q: '', location: '', category: '', from: '', to: '', minPrice: '', maxPrice: '', availableOnly: false
};

const sortOptions = [
  ['upcoming', 'Upcoming first'],
  ['newest', 'Newest first'],
  ['price-asc', 'Price: low to high'],
  ['price-desc', 'Price: high to low'],
  ['seats', 'Most seats available']
] as const;

function dateBoundary(value: string, endOfDay: boolean) {
  if (!value) return '';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day, endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0, endOfDay ? 999 : 0).toISOString();
}

export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [categories, setCategories] = useState<EventCategoryCount[]>([]);
  const [categoryError, setCategoryError] = useState('');
  const [pagination, setPagination] = useState<EventSearchResult['pagination']>({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [sort, setSort] = useState<(typeof sortOptions)[number][0]>('upcoming');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  async function loadEvents(values = filters, nextPage = page, nextSort = sort) {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (values.q.trim()) params.set('q', values.q.trim());
    if (values.location.trim()) params.set('location', values.location.trim());
    if (values.category) params.set('category', values.category);
    if (values.from) params.set('from', dateBoundary(values.from, false));
    if (values.to) params.set('to', dateBoundary(values.to, true));
    if (values.minPrice) params.set('minPrice', values.minPrice);
    if (values.maxPrice) params.set('maxPrice', values.maxPrice);
    if (values.availableOnly) params.set('availableOnly', 'true');
    params.set('sort', nextSort);
    params.set('page', String(nextPage));
    params.set('limit', '9');
    try {
      const result = await api.discoverEvents(params.toString());
      setEvents(result.events);
      setPagination(result.pagination);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load events.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadEvents(emptyFilters, 1, 'upcoming');
    void api.eventCategories().then(setCategories).catch((reason: unknown) => {
      setCategoryError(reason instanceof Error ? reason.message : 'Categories are temporarily unavailable.');
    });
  }, []);

  function update<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    setPage(1);
    void loadEvents(filters, 1, sort);
  }

  function selectCategory(category: string) {
    const next = { ...filters, category };
    setFilters(next);
    setPage(1);
    void loadEvents(next, 1, sort);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setSort('upcoming');
    setPage(1);
    void loadEvents(emptyFilters, 1, 'upcoming');
  }

  function changeSort(nextSort: (typeof sortOptions)[number][0]) {
    setSort(nextSort);
    setPage(1);
    void loadEvents(filters, 1, nextSort);
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    void loadEvents(filters, nextPage, sort);
  }

  return (
    <div>
      <section className="hero-panel relative overflow-hidden">
        <div className="hero-glow" />
        <div className="relative max-w-3xl">
          <div className="eyebrow"><span className="pulse-dot" /> LIVE YOUR STORY</div>
          <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-[-.05em] text-white sm:text-7xl">Find your<br />next <span className="text-gradient">something.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Discover live music, ideas worth sharing, big-game energy, and experiences waiting around the corner.</p>
          <a href="#events" className="button-primary mt-8 inline-flex">Explore events <ArrowDown size={17} /></a>
        </div>
        <div className="hero-stamp" aria-hidden="true"><span>GOOD TIMES</span><strong>✳</strong><span>START HERE</span></div>
      </section>

      <section id="events" className="scroll-mt-24 pt-16 sm:pt-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">THE GOOD STUFF</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Find your next event<span className="text-orange-400">.</span></h2></div>
          <button onClick={() => setShowFilters((visible) => !visible)} className="button-quiet" aria-expanded={showFilters}><SlidersHorizontal size={16} /> {showFilters ? 'Hide filters' : 'Filters'}</button>
        </div>

        <nav className="category-nav" aria-label="Browse event categories">
          <button type="button" onClick={() => selectCategory('')} className={`category-tab ${filters.category ? '' : 'active'}`}>All events <span>{categories.reduce((total, item) => total + item.count, 0)}</span></button>
          {categories.map((category) => <button type="button" key={category._id} onClick={() => selectCategory(category._id)} className={`category-tab ${filters.category === category._id ? 'active' : ''}`}>{category._id}<span>{category.count}</span></button>)}
        </nav>
        {categoryError && <p className="mt-2 text-xs text-amber-300" role="status">{categoryError}</p>}

        <form onSubmit={applyFilters} className="search-bar mt-5">
          <Search size={19} className="shrink-0 text-slate-500" />
          <input value={filters.q} onChange={(event) => update('q', event.target.value)} placeholder="Search events, places, categories, organizers…" aria-label="Search events, places, categories, or organizers" />
          <button className="button-primary !px-5 !py-2.5">Search</button>
        </form>

        {showFilters && <form onSubmit={applyFilters} className="filter-grid mt-3">
          <input className="input-field" value={filters.location} onChange={(event) => update('location', event.target.value)} placeholder="City, venue or location" aria-label="Location" />
          <select className="input-field" value={filters.category} onChange={(event) => update('category', event.target.value)} aria-label="Category">
            <option value="">All categories</option>{categories.map((category) => <option key={category._id} value={category._id}>{category._id}</option>)}
          </select>
          <label className="field-label">From date<input className="input-field mt-2" type="date" value={filters.from} onChange={(event) => update('from', event.target.value)} /></label>
          <label className="field-label">To date<input className="input-field mt-2" type="date" value={filters.to} onChange={(event) => update('to', event.target.value)} /></label>
          <label className="field-label">Min ticket price<input className="input-field mt-2" type="number" min="0" step="0.01" value={filters.minPrice} onChange={(event) => update('minPrice', event.target.value)} placeholder="No minimum" /></label>
          <label className="field-label">Max ticket price<input className="input-field mt-2" type="number" min="0" step="0.01" value={filters.maxPrice} onChange={(event) => update('maxPrice', event.target.value)} placeholder="No maximum" /></label>
          <label className="available-filter"><input type="checkbox" checked={filters.availableOnly} onChange={(event) => update('availableOnly', event.target.checked)} /> Only events with seats available</label>
          <div className="flex flex-wrap gap-2"><button type="submit" className="button-primary !py-2">Apply filters</button><button type="button" onClick={clearFilters} className="button-quiet !py-2"><X size={15} /> Clear all</button></div>
        </form>}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">{loading ? 'Finding events…' : `${pagination.total} ${pagination.total === 1 ? 'event' : 'events'} to explore`}</p>
          <label className="sort-control">Sort by
            <select className="input-field !w-auto !py-2" value={sort} onChange={(event) => changeSort(event.target.value as (typeof sortOptions)[number][0])}>
              {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        {error && <div role="alert" className="notice-error mt-6"><span>Could not load events</span><span>{error}</span><button onClick={() => void loadEvents()} className="button-quiet mt-2">Try again</button></div>}
        {loading ? <div className="event-grid mt-4">{[1, 2, 3].map((id) => <div key={id} className="skeleton-card" />)}</div> :
          !error && (events.length ? <>
            <div className="event-grid mt-4">{events.map((event) => <EventCard key={event._id} event={event} onBooked={(bookingId) => navigate(`/bookings/${bookingId}/ticket`)} />)}</div>
            <div className="pagination-bar">
              <button type="button" className="button-quiet" onClick={() => changePage(page - 1)} disabled={page <= 1 || loading}><ArrowLeft size={15} /> Previous</button>
              <span>Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span>
              <button type="button" className="button-quiet" onClick={() => changePage(page + 1)} disabled={page >= pagination.totalPages || loading}>Next <ArrowRight size={15} /></button>
            </div>
          </> : <div className="empty-panel mt-7"><span className="empty-icon">✳</span><h3>No events match those filters</h3><p>Try a different search or clear some filters to see more events.</p><button className="button-quiet mt-4" onClick={clearFilters}>Clear all filters</button><Link to="/organizer/login" className="mt-4 text-xs text-orange-300 hover:text-orange-200">Are you an organizer? Bring your next event to Gather</Link></div>)}
      </section>
    </div>
  );
}
