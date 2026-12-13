import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, Check, Clock3, LockKeyhole, Mail, MapPin, Ticket, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { BookingItem, CustomerProfile, EventItem } from '../types';

function getEvent(event: EventItem | string): EventItem | null {
  return typeof event === 'string' ? null : event;
}

export default function Profile() {
  const { syncProfile } = useAuth();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [notice, setNotice] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [nextProfile, nextBookings] = await Promise.all([api.profile(), api.bookings()]);
      setProfile(nextProfile);
      setBookings(nextBookings);
      setName(nextProfile.name);
      setPhone(nextProfile.phone || '');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  const upcoming = useMemo(() => {
    const events = new Map<string, { event: EventItem; tickets: number }>();
    for (const booking of bookings) {
      const event = getEvent(booking.event);
      if (!event || booking.status !== 'confirmed' || new Date(event.dateTime).getTime() <= Date.now()) continue;
      const current = events.get(event._id);
      events.set(event._id, { event, tickets: (current?.tickets || 0) + booking.tickets });
    }
    return [...events.values()].sort((first, second) => new Date(first.event.dateTime).getTime() - new Date(second.event.dateTime).getTime());
  }, [bookings]);

  const stats = useMemo(() => ({
    bookings: bookings.length,
    confirmed: bookings.filter((booking) => booking.status === 'confirmed').length,
    tickets: bookings.reduce((total, booking) => total + booking.tickets, 0)
  }), [bookings]);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setSavingProfile(true);
    setError('');
    setNotice('');
    try {
      const updated = await api.updateProfile({ name, phone });
      setProfile(updated);
      setName(updated.name);
      setPhone(updated.phone || '');
      syncProfile({ name: updated.name, phone: updated.phone });
      setNotice('Your profile has been updated.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not update your profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    setPasswordError('');
    setPasswordNotice('');
    if (newPassword !== confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordNotice('Your password has been changed.');
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : 'Could not change your password.');
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) return <section><p className="eyebrow">YOUR ACCOUNT</p><h1 className="page-title">Profile<span className="text-orange-400">.</span></h1><div className="profile-loading"><div className="skeleton-row" /><div className="skeleton-row" /><div className="skeleton-row" /></div></section>;

  if (!profile) return <section className="empty-panel profile-empty"><span className="empty-icon"><UserRound /></span><h1>Profile unavailable</h1><p>{error || 'We could not load your account details.'}</p><button className="button-quiet mt-5" onClick={() => void load()}>Try again</button></section>;

  return <section className="profile-page">
    <div className="profile-heading">
      <div><p className="eyebrow">YOUR ACCOUNT</p><h1 className="page-title">A little about you<span className="text-orange-400">.</span></h1><p className="mt-2 text-sm text-slate-400">Manage your details, keep your account secure, and see what’s coming up.</p></div>
      <div className="profile-member"><span><UserRound size={20} /></span><div><strong>{profile.name}</strong><small>Gather member since {new Date(profile.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</small></div></div>
    </div>

    {notice && <p className="notice-success mt-5" role="status"><Check size={16} />{notice}</p>}
    {error && <p className="notice-error mt-5" role="alert">{error}</p>}

    <div className="profile-stats">
      <article className="metric-card"><span className="metric-icon"><Ticket /></span><p>Total bookings</p><strong>{stats.bookings}</strong></article>
      <article className="metric-card"><span className="metric-icon"><Check /></span><p>Confirmed bookings</p><strong>{stats.confirmed}</strong></article>
      <article className="metric-card"><span className="metric-icon"><CalendarDays /></span><p>Upcoming events</p><strong>{upcoming.length}</strong></article>
      <article className="metric-card"><span className="metric-icon"><Ticket /></span><p>Tickets booked</p><strong>{stats.tickets}</strong></article>
    </div>

    <div className="profile-forms">
      <form className="panel-card profile-form" onSubmit={(event) => void saveProfile(event)}>
        <div className="profile-section-heading"><span className="metric-icon"><UserRound /></span><div><p className="eyebrow">PERSONAL DETAILS</p><h2>Profile information</h2></div></div>
        <label className="field-label">Full name<input className="input-field mt-2" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={100} required autoComplete="name" /></label>
        <label className="field-label">Email address<span className="profile-readonly"><Mail size={15} />{profile.email}<small>Contact support to change your email</small></span></label>
        <label className="field-label">Phone number <span className="font-normal text-slate-500">(optional)</span><input className="input-field mt-2" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={30} autoComplete="tel" placeholder="+1 555 010 1234" /></label>
        <div className="profile-account-facts"><span>Account type<strong>Customer</strong></span><span>Member since<strong>{new Date(profile.createdAt).toLocaleDateString()}</strong></span></div>
        <button className="button-primary mt-1 w-full" disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save profile'}</button>
      </form>

      <form className="panel-card profile-form" onSubmit={(event) => void savePassword(event)}>
        <div className="profile-section-heading"><span className="metric-icon"><LockKeyhole /></span><div><p className="eyebrow">ACCOUNT SECURITY</p><h2>Change password</h2></div></div>
        {passwordNotice && <p className="notice-success" role="status"><Check size={16} />{passwordNotice}</p>}
        {passwordError && <p className="notice-error" role="alert">{passwordError}</p>}
        <label className="field-label">Current password<input className="input-field mt-2" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required autoComplete="current-password" /></label>
        <label className="field-label">New password<input className="input-field mt-2" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} required autoComplete="new-password" /></label>
        <label className="field-label">Confirm new password<input className="input-field mt-2" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={128} required autoComplete="new-password" /></label>
        <p className="text-xs leading-5 text-slate-500">Use at least 8 characters with a letter and a number. Your current password is verified before it is changed.</p>
        <button className="button-primary mt-1 w-full" disabled={savingPassword}>{savingPassword ? 'Updating…' : 'Update password'}</button>
      </form>
    </div>

    <div className="profile-activity">
      <section className="panel-card">
        <div className="mb-4"><p className="eyebrow">YOUR PLANS</p><h2 className="mt-1 text-xl font-bold text-white">Upcoming events</h2></div>
        {upcoming.length ? <div className="profile-upcoming-list">{upcoming.map(({ event, tickets }) => <Link className="profile-upcoming" key={event._id} to={`/events/${event._id}`}>
          <span className="profile-upcoming-date">{new Date(event.dateTime).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
          <span className="min-w-0 flex-1"><strong>{event.name}</strong><small><MapPin size={12} />{event.venue}</small></span>
          <span className="profile-upcoming-tickets">{tickets} ticket{tickets === 1 ? '' : 's'}</span>
        </Link>)}</div> : <div className="profile-inline-empty"><Clock3 size={19} /><p>No upcoming events yet.</p><Link to="/">Explore the event calendar</Link></div>}
      </section>

      <section className="panel-card">
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="eyebrow">YOUR HISTORY</p><h2 className="mt-1 text-xl font-bold text-white">Booking history</h2></div><Link to="/bookings" className="text-xs font-bold text-orange-300 hover:text-orange-200">All tickets</Link></div>
        {bookings.length ? <div className="profile-history-list">{bookings.map((booking) => {
          const event = getEvent(booking.event);
          return <article className="profile-history-item" key={booking._id}>
            <span className="profile-history-icon"><Ticket size={16} /></span>
            <div className="min-w-0 flex-1"><strong>{event?.name || 'Event details unavailable'}</strong><small>{booking.confirmationId} · {new Date(booking.bookedAt).toLocaleDateString()}</small></div>
            <div className="text-right"><span className={`status-pill ${booking.status}`}>{booking.status}</span><small className="profile-history-total">${booking.totalPrice.toFixed(2)}</small></div>
          </article>;
        })}</div> : <div className="profile-inline-empty"><Ticket size={19} /><p>Your bookings will appear here.</p><Link to="/">Find an event</Link></div>}
      </section>
    </div>
  </section>;
}
