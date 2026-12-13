import { CalendarDays, LogOut, Ticket, UserRound, WandSparkles } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
        <nav className="page-shell flex h-[76px] items-center justify-between" aria-label="Main navigation">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-black tracking-tight text-white">
            <span className="brand-mark"><WandSparkles size={18} /></span> gather<span className="text-orange-400">.</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-5">
            <NavLink to="/" className="nav-link hidden sm:inline-flex"><CalendarDays size={16} /> Explore</NavLink>
            {user?.role === 'user' && <NavLink to="/bookings" className="nav-link"><Ticket size={16} /><span className="hidden sm:inline">My tickets</span></NavLink>}
            {user?.role === 'user' && <NavLink to="/profile" className="nav-link"><UserRound size={16} /><span className="hidden sm:inline">Profile</span></NavLink>}
            {user?.role === 'organizer' && <NavLink to="/organizer" className="nav-link"><span>Organizer dashboard</span></NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" className="nav-link"><span>Admin dashboard</span></NavLink>}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="hidden text-sm font-medium text-slate-300 md:inline">{user.name}</span>
                <button onClick={logout} className="icon-button" aria-label="Sign out"><LogOut size={17} /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/organizer/login" className="nav-link hidden sm:inline-flex">Organizers</Link>
                <Link to="/login" className="nav-link"><UserRound size={16} /><span className="hidden sm:inline">Sign in</span></Link>
                <Link to="/register" className="button-primary !px-4 !py-2.5">Join free</Link>
              </div>
            )}
          </div>
        </nav>
      </header>
      <main className="page-shell pb-20 pt-9 sm:pt-12"><Outlet /></main>
      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        Made for nights worth remembering <span className="text-orange-400">✦</span>
      </footer>
    </div>
  );
}
