import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import EventsList from './components/EventsList';
import ParticipantsList from './components/ParticipantsList';
import RegistrationsList from './components/RegistrationsList';
import AdminPanel from './components/AdminPanel';
import Login from './components/Login';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    try {
      const token = localStorage.getItem('authToken');
      if (token) {
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.warn('LocalStorage not available:', error);
      // Continue without authentication check
    }
  }, []);

  const handleLogin = (token) => {
    try {
      localStorage.setItem('authToken', token);
      setIsAuthenticated(true);
    } catch (error) {
      console.warn('Could not save token:', error);
      setIsAuthenticated(true); // Allow login even if storage fails
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('authToken');
    } catch (error) {
      console.warn('Could not remove token:', error);
    }
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="container">
            <h1>Event Management System</h1>
            <div className="nav-links">
              <Link to="/">Dashboard</Link>
              <Link to="/events">Events</Link>
              <Link to="/participants">Participants</Link>
              <Link to="/registrations">Registrations</Link>
              <Link to="/admin">Admin Panel</Link>
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </nav>

        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/events" element={<EventsList />} />
            <Route path="/participants" element={<ParticipantsList />} />
            <Route path="/registrations" element={<RegistrationsList />} />
            <Route path="/admin" element={<AdminPanel />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
