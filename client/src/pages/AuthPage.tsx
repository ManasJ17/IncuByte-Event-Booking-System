import { useState } from 'react';
import { ArrowRight, Ticket } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  const { user, login, register, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  if (user) return <Navigate to="/" replace />;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (registering && password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    try {
      if (registering) await register(name.trim(), email, password);
      else await login(email, password);
      navigate((location.state as { from?: string } | null)?.from || '/');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-aside"><div className="eyebrow"><span className="pulse-dot" /> YOUR NEXT STORY STARTS HERE</div><h1>{registering ? 'Make room for\nmore memories.' : 'Good to see\nyou again.'}</h1><p>One place for the experiences you’ll talk about long after the lights come up.</p><div className="auth-ticket"><Ticket size={20} /><span>Find a moment worth showing up for.</span><span>✦</span></div></div>
      <form className="auth-form" onSubmit={(event) => void submit(event)}>
        <div><p className="eyebrow">{registering ? 'JOIN THE CROWD' : 'WELCOME BACK'}</p><h2>{registering ? 'Create your account' : 'Sign in to Gather'}</h2><p className="text-sm text-slate-400">{registering ? 'Your next favorite night is one step away.' : 'Pick up right where the good times left off.'}</p></div>
        {registering && <label className="field-label">Your name<input className="input-field mt-2" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" /></label>}
        <label className="field-label">Email address<input className="input-field mt-2" value={email} onChange={(e) => setEmail(e.target.value)} required type="email" autoComplete="email" /></label>
        <label className="field-label">Password<input className="input-field mt-2" value={password} onChange={(e) => setPassword(e.target.value)} required type="password" minLength={registering ? 8 : 1} autoComplete={registering ? 'new-password' : 'current-password'} /></label>
        {error && <p className="notice-error" role="alert">{error}</p>}
        <button disabled={loading} className="button-primary w-full justify-center !py-3.5">{loading ? 'Please wait…' : registering ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
        <p className="text-center text-sm text-slate-400">{registering ? 'Already have an account?' : 'New to Gather?'} <Link className="font-semibold text-orange-300 hover:text-orange-200" to={registering ? '/login' : '/register'}>{registering ? 'Sign in' : 'Create an account'}</Link></p>
        <p className="text-center text-xs text-slate-500">Organizing events? <Link className="text-orange-300 hover:text-orange-200" to={registering ? '/organizer/register' : '/organizer/login'}>{registering ? 'Apply as an organizer' : 'Organizer sign in'}</Link></p>
      </form>
    </div>
  );
}
