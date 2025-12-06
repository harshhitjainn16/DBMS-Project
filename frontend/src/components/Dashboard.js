import React, { useState, useEffect } from 'react';
import { eventsAPI, registrationsAPI } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, eventsRes, regsRes] = await Promise.all([
        eventsAPI.getStats(),
        eventsAPI.getAll({ status: 'upcoming' }),
        registrationsAPI.getAll(),
      ]);

      setStats(statsRes.data.data);
      setUpcomingEvents(eventsRes.data.data.slice(0, 5));
      setRecentRegistrations(regsRes.data.data.slice(0, 5));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Events</h3>
          <div className="stat-value">{stats?.total_events || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Upcoming Events</h3>
          <div className="stat-value">{stats?.upcoming_events || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Completed Events</h3>
          <div className="stat-value">{stats?.completed_events || 0}</div>
        </div>
        <div className="stat-card">
          <h3>Total Registrations</h3>
          <div className="stat-value">{stats?.total_registrations || 0}</div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="card">
        <h3>Upcoming Events</h3>
        {upcomingEvents.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Event Name</th>
                <th>Date</th>
                <th>Venue</th>
                <th>Capacity</th>
                <th>Registered</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {upcomingEvents.map((event) => (
                <tr key={event.event_id}>
                  <td>{event.event_name}</td>
                  <td>{new Date(event.event_date).toLocaleDateString()}</td>
                  <td>{event.venue}</td>
                  <td>{event.capacity}</td>
                  <td>{event.registered_count}</td>
                  <td>
                    <span className={`badge badge-${event.status}`}>
                      {event.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No upcoming events</p>
        )}
      </div>

      {/* Recent Registrations */}
      <div className="card">
        <h3>Recent Registrations</h3>
        {recentRegistrations.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Participant</th>
                <th>Email</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentRegistrations.map((reg) => (
                <tr key={reg.registration_id}>
                  <td>{reg.event_name}</td>
                  <td>{`${reg.first_name} ${reg.last_name}`}</td>
                  <td>{reg.email}</td>
                  <td>{new Date(reg.registration_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${reg.status}`}>
                      {reg.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No recent registrations</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
