import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Home from './components/Home';
import Chatbot from './components/Chatbot';
import Booking from './components/Booking';
import LoginSignup from './components/LoginSignup';
import TherapistDashboard from './components/TherapistDashboard';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('calmly-user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('calmly-token') || '');

  useEffect(() => {
    if (token) {
      localStorage.setItem('calmly-token', token);
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('calmly-token');
    localStorage.removeItem('calmly-user');
    setToken('');
    setUser(null);
  };

  const isAuthenticated = Boolean(token);

  return (
    <div className="app-shell">
      <nav className="navbar">
        <Link to="/">Calmly</Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/chatbot">WellBot</Link>
          <Link to="/booking">Book Session</Link>
          {user?.role === 'therapist' || user?.role === 'admin' ? <Link to="/therapist">Therapist Dashboard</Link> : null}
          {user?.role === 'admin' ? <Link to="/admin">Admin Dashboard</Link> : null}
          {!isAuthenticated ? <Link to="/auth">Login</Link> : <button onClick={handleLogout}>Logout</button>}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={!isAuthenticated ? <LoginSignup setUser={setUser} setToken={setToken} /> : <Navigate to="/chatbot" />} />
        <Route path="/chatbot" element={<Chatbot token={token} />} />
        <Route path="/booking" element={isAuthenticated ? <Booking token={token} /> : <Navigate to="/auth" />} />
        <Route path="/therapist" element={isAuthenticated && (user?.role === 'therapist' || user?.role === 'admin') ? <TherapistDashboard token={token} /> : <Navigate to="/auth" />} />
        <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <AdminDashboard token={token} /> : <Navigate to="/auth" />} />
        <Route path="*" element={<h2 className="page-title">Page not found</h2>} />
      </Routes>
    </div>
  );
}

export default App;
