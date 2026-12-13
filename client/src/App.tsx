import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Admin from './pages/Admin';
import AuthPage from './pages/AuthPage';
import Bookings from './pages/Bookings';
import Home from './pages/Home';

export default function App() {
  return <AuthProvider><Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="login" element={<AuthPage mode="login" />} />
      <Route path="register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route path="bookings" element={<Bookings />} />
      </Route>
      <Route element={<ProtectedRoute admin />}>
        <Route path="admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  </Routes></AuthProvider>;
}
