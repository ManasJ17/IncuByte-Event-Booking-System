import { useState, type FormEvent } from 'react';
import { ArrowRight, Building2, ClipboardCheck } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function OrganizerAuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registering = mode === 'register';
  const { user, organizerLogin, loading } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [applicationSent, setApplicationSent] = useState(false);

  if (user) return <Navigate to={user.role === 'organizer' ? '/organizer' : '/'} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      if (registering) {
        await api.organizerRegister({ name, organizationName, email, phone, password, description });
        setApplicationSent(true);
      } else {
        await organizerLogin(email, password);
        navigate('/organizer');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Something went wrong. Please try again.');
    }
  }

  if (applicationSent) {
    return <section className="auth-wrap organizer-application">
      <div className="application-icon"><ClipboardCheck size={30} /></div>
      <p className="eyebrow">APPLICATION RECEIVED</p>
      <h1>Thanks for applying, {name}.</h1>
      <p>Your organizer application for <strong>{organizationName}</strong> is pending review. You can sign in once an administrator approves it.</p>
      <Link to="/organizer/login" className="button-primary mt-5">Organizer sign in <ArrowRight size={17} /></Link>
      <Link to="/" className="mt-4 text-sm text-slate-400 hover:text-white">Return to event discovery</Link>
    </section>;
  }

  return <div className="auth-wrap">
    <div className="auth-aside">
      <div className="eyebrow"><Building2 size={15} /> FOR THE PEOPLE WHO MAKE IT HAPPEN</div>
      <h1>{registering ? 'Bring your\nnext idea to life.' : 'Welcome back\nto the stage.'}</h1>
      <p>Manage your events, understand your audience, and spend more time creating memorable experiences.</p>
      <div className="auth-ticket"><Building2 size={20} /><span>One workspace for your events and ticket sales.</span><span>✦</span></div>
    </div>
    <form className="auth-form" onSubmit={(event) => void submit(event)}>
      <div>
        <p className="eyebrow">{registering ? 'ORGANIZER APPLICATION' : 'ORGANIZER PORTAL'}</p>
        <h2>{registering ? 'Apply to host events' : 'Sign in as an organizer'}</h2>
        <p className="text-sm text-slate-400">{registering ? 'Applications are reviewed by the Gather team.' : 'Approved organizers can manage their events and view sales.'}</p>
      </div>
      {registering && <>
        <label className="field-label">Your name<input className="input-field mt-2" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" /></label>
        <label className="field-label">Organization name<input className="input-field mt-2" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} required minLength={2} maxLength={150} /></label>
        <label className="field-label">Phone number<input className="input-field mt-2" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required minLength={7} maxLength={30} autoComplete="tel" /></label>
        <label className="field-label">About your organization <span className="font-normal text-slate-500">(optional)</span><textarea className="input-field mt-2 min-h-20 resize-y" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} /></label>
      </>}
      <label className="field-label">Email address<input className="input-field mt-2" value={email} onChange={(e) => setEmail(e.target.value)} required type="email" autoComplete="email" /></label>
      <label className="field-label">Password<input className="input-field mt-2" value={password} onChange={(e) => setPassword(e.target.value)} required type="password" minLength={registering ? 8 : 1} autoComplete={registering ? 'new-password' : 'current-password'} /></label>
      {error && <p className="notice-error" role="alert">{error}</p>}
      <button disabled={loading} className="button-primary w-full justify-center !py-3.5">{loading ? 'Please wait…' : registering ? 'Submit application' : 'Sign in'} <ArrowRight size={17} /></button>
      <p className="text-center text-sm text-slate-400">{registering ? 'Already applied?' : 'Not an organizer yet?'} <Link className="font-semibold text-orange-300 hover:text-orange-200" to={registering ? '/organizer/login' : '/organizer/register'}>{registering ? 'Sign in' : 'Apply here'}</Link></p>
      <p className="text-center text-xs text-slate-500"><Link to="/login" className="text-orange-300 hover:text-orange-200">Customer or admin sign in</Link></p>
    </form>
  </div>;
}
