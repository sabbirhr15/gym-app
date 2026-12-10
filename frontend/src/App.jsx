// SHARED FILE: keu edit korbe na. Shob route age thekei ache.
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx'; // Member 1
import Navbar from './components/Navbar.jsx'; // Member 1
import RequireAuth from './components/RequireAuth.jsx'; // Member 1
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx'; // Member 1
import Register from './pages/Register.jsx'; // Member 1
import ForgotPassword from './pages/ForgotPassword.jsx'; // Member 1
import ResetPassword from './pages/ResetPassword.jsx'; // Member 1
import Plans from './pages/Plans.jsx'; // Member 2
import AdminPlans from './pages/admin/AdminPlans.jsx'; // Member 2
import AdminClasses from './pages/admin/AdminClasses.jsx'; // Member 2
import Classes from './pages/Classes.jsx'; // Member 3
import MyBookings from './pages/MyBookings.jsx'; // Member 3

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset/:token" element={<ResetPassword />} />
          <Route path="/plans" element={<RequireAuth><Plans /></RequireAuth>} />
          <Route path="/classes" element={<RequireAuth><Classes /></RequireAuth>} />
          <Route path="/my-bookings" element={<RequireAuth><MyBookings /></RequireAuth>} />
          <Route path="/admin/plans" element={<RequireAuth role="admin"><AdminPlans /></RequireAuth>} />
          <Route path="/admin/classes" element={<RequireAuth role="admin"><AdminClasses /></RequireAuth>} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
