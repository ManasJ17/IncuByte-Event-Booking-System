import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Admin from './pages/Admin';
import AuthPage from './pages/AuthPage';
import Bookings from './pages/Bookings';
import Home from './pages/Home';
import OrganizerAuthPage from './pages/OrganizerAuthPage';
import OrganizerDashboard from './pages/OrganizerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import BookingTicketPage from './pages/BookingTicket';
import EventDetails from './pages/EventDetails';
import Profile from './pages/Profile';

export default function App() {
  return <AuthProvider><Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="events/:id" element={<EventDetails />} />
      <Route path="login" element={<AuthPage mode="login" />} />
      <Route path="register" element={<AuthPage mode="register" />} />
      <Route path="organizer/login" element={<OrganizerAuthPage mode="login" />} />
      <Route path="organizer/register" element={<OrganizerAuthPage mode="register" />} />
      <Route element={<ProtectedRoute role="user" />}>
        <Route path="bookings" element={<Bookings />} />
        <Route path="bookings/:id/ticket" element={<BookingTicketPage />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/events" element={<Admin />} />
      </Route>
      <Route element={<ProtectedRoute role="organizer" />}>
        <Route path="organizer" element={<OrganizerDashboard />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes></AuthProvider>;
}
