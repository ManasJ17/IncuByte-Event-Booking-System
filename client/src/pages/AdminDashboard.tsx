import { useEffect, useState } from 'react';
import { ArrowUpRight, Building2, CalendarDays, Check, DollarSign, ShieldAlert, Ticket, Users, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import type { AdminDashboardData, OrganizerItem } from '../types';

const currency = (amount: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(amount);

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [organizers, setOrganizers] = useState<OrganizerItem[]>([]);
  const [pendingOnly, setPendingOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    setError('');
    try {
      const [summary, applications] = await Promise.all([
        api.adminDashboard(),
        api.adminOrganizers(pendingOnly)
      ]);
      setDashboard(summary);
      setOrganizers(applications);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load the admin dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [pendingOnly]);

  async function changeStatus(organizer: OrganizerItem, action: 'approve' | 'reject' | 'suspend' | 'activate') {
    const prompts = {
      approve: `Approve ${organizer.organizationName}? They will be able to manage their own events.`,
      reject: `Reject ${organizer.organizationName}'s application?`,
      suspend: `Suspend ${organizer.organizationName}? They will immediately lose access.`,
      activate: `Activate ${organizer.organizationName}'s organizer account?`
    };
    const labels = { approve: 'approved', reject: 'rejected', suspend: 'suspended', activate: 'activated' };
    if (!window.confirm(prompts[action])) return;
    try {
      await api.updateOrganizerStatus(organizer._id, action);
      setNotice(`${organizer.organizationName} is now ${labels[action]}.`);
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not update organizer status.');
    }
  }

  return <section>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">PLATFORM OVERVIEW</p><h1 className="page-title">Admin dashboard<span className="text-orange-400">.</span></h1><p className="mt-2 text-slate-400">A live view of organizers, events, and ticket activity across Gather.</p></div>
      <Link to="/admin/events" className="button-primary"><CalendarDays size={16} /> Manage all events</Link>
    </div>
    {notice && <p className="notice-success mt-5" role="status">{notice}</p>}
    {error && <p className="notice-error mt-5" role="alert">{error}</p>}
    {loading ? <div className="metric-grid mt-7">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton-row" />)}</div> : dashboard && <>
      <div className="metric-grid mt-7">
        <Metric label="Customers" value={dashboard.totalCustomers} icon={<Users />} />
        <Metric label="Organizers" value={dashboard.totalOrganizers} icon={<Building2 />} />
        <Metric label="Events" value={dashboard.totalEvents} icon={<CalendarDays />} />
        <Metric label="Confirmed bookings" value={dashboard.confirmedBookings} icon={<Ticket />} />
        <Metric label="Tickets sold" value={dashboard.ticketsSold} icon={<ArrowUpRight />} />
        <Metric label="Confirmed revenue" value={currency(dashboard.revenue)} icon={<DollarSign />} />
      </div>
      <div className="dashboard-columns mt-7">
        <section className="panel-card">
          <div className="mb-4"><p className="eyebrow">ORGANIZER APPROVALS</p><h2 className="mt-1 text-xl font-bold text-white">Organizer management</h2><p className="mt-1 text-sm text-slate-400">{dashboard.pendingOrganizers} awaiting review · {dashboard.approvedOrganizers} approved</p></div>
          <div className="mb-4 flex gap-2"><button onClick={() => setPendingOnly(true)} className={`filter-tab ${pendingOnly ? 'active' : ''}`}>Pending ({dashboard.pendingOrganizers})</button><button onClick={() => setPendingOnly(false)} className={`filter-tab ${!pendingOnly ? 'active' : ''}`}>All organizers</button></div>
          {organizers.length ? <div className="space-y-3">{organizers.map((organizer) => <OrganizerCard key={organizer._id} organizer={organizer} onAction={(action) => void changeStatus(organizer, action)} />)}</div> :
            <div className="empty-panel !min-h-48"><span className="empty-icon"><Check /></span><h3>{pendingOnly ? 'You’re all caught up' : 'No organizers yet'}</h3><p>{pendingOnly ? 'There are no pending applications right now.' : 'Organizer applications will appear here.'}</p></div>}
        </section>
        <div className="space-y-5">
          <section className="panel-card">
            <div className="mb-4"><p className="eyebrow">LEADERBOARD</p><h2 className="mt-1 text-xl font-bold text-white">Top organizers</h2></div>
            {dashboard.topOrganizers.length ? <div className="activity-list">{dashboard.topOrganizers.map((organizer, index) => <div key={organizer._id} className="activity-item">
              <span className="rank-number">{String(index + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1"><strong>{organizer.organizationName}</strong><p>{organizer.ticketsSold} tickets · {organizer.confirmedBookings} bookings</p></div>
              <strong>{currency(organizer.revenue)}</strong>
            </div>)}</div> : <p className="py-8 text-center text-sm text-slate-500">Confirmed organizer ticket sales will appear here.</p>}
          </section>
          <section className="panel-card">
            <div className="mb-3"><p className="eyebrow">PLATFORM ACTIVITY</p><h2 className="mt-1 text-xl font-bold text-white">Recent bookings</h2></div>
            {dashboard.recentBookings.length ? <div className="activity-list">{dashboard.recentBookings.slice(0, 6).map((booking) => <div key={booking._id} className="activity-item">
              <span className="activity-icon"><Ticket size={16} /></span><div className="min-w-0 flex-1"><strong>{booking.customer?.name || 'Customer'}</strong><p>{booking.event?.name || 'Event'} · {booking.tickets} tickets</p></div>
              <div className="text-right"><strong>{currency(booking.totalPrice)}</strong><small>{new Date(booking.bookedAt).toLocaleDateString()}</small></div>
            </div>)}</div> : <p className="py-8 text-center text-sm text-slate-500">Bookings will appear here.</p>}
          </section>
        </div>
      </div>
    </>}
  </section>;
}

function OrganizerCard({ organizer, onAction }: { organizer: OrganizerItem; onAction: (action: 'approve' | 'reject' | 'suspend' | 'activate') => void }) {
  return <article className="organizer-card">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div><h3 className="font-bold text-white">{organizer.organizationName}</h3><p className="mt-0.5 text-sm text-slate-300">{organizer.name}</p></div>
      <span className={`organizer-status ${organizer.status}`}>{organizer.status}</span>
    </div>
    <div className="mt-3 grid gap-1 text-xs text-slate-400 sm:grid-cols-2"><p>{organizer.email}</p><p>{organizer.phone}</p></div>
    {organizer.description && <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-400">{organizer.description}</p>}
    <p className="mt-3 text-[11px] text-slate-500">Applied {new Date(organizer.createdAt).toLocaleDateString()}</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {organizer.status === 'pending' && <>
        <button className="button-primary !py-2 !text-xs" onClick={() => onAction('approve')}><Check size={14} /> Approve</button>
        <button className="button-quiet !py-2 !text-xs text-rose-300" onClick={() => onAction('reject')}><X size={14} /> Reject</button>
      </>}
      {organizer.status === 'approved' && <button className="button-quiet !py-2 !text-xs text-amber-200" onClick={() => onAction('suspend')}><ShieldAlert size={14} /> Suspend</button>}
      {(organizer.status === 'suspended' || organizer.status === 'rejected') && <button className="button-quiet !py-2 !text-xs" onClick={() => onAction('activate')}><Check size={14} /> Activate</button>}
    </div>
  </article>;
}

function Metric({ label, value, icon }: { label: string; value: string | number; icon: ReactNode }) {
  return <article className="metric-card"><span className="metric-icon">{icon}</span><p>{label}</p><strong>{value}</strong></article>;
}
