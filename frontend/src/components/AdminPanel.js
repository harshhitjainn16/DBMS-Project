import React, { useState, useEffect } from 'react';
import { eventsAPI, participantsAPI, registrationsAPI } from '../services/api';

function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    events: 0,
    participants: 0,
    registrations: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [eventsRes, partsRes, regsRes] = await Promise.all([
        eventsAPI.getAll(),
        participantsAPI.getAll(),
        registrationsAPI.getAll(),
      ]);

      setStats({
        events: eventsRes.data.data.length,
        participants: partsRes.data.data.length,
        registrations: regsRes.data.data.length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Admin Panel</h2>
      </div>

      {/* Admin Tabs */}
      <div className="card">
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'overview' ? styles.activeTab : {}),
            }}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'settings' ? styles.activeTab : {}),
            }}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'database' ? styles.activeTab : {}),
            }}
            onClick={() => setActiveTab('database')}
          >
            Database Info
          </button>
        </div>

        {/* Tab Content */}
        <div style={styles.tabContent}>
          {activeTab === 'overview' && (
            <div>
              <h3>System Overview</h3>
              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Events</h3>
                  <div className="stat-value">{stats.events}</div>
                </div>
                <div className="stat-card">
                  <h3>Total Participants</h3>
                  <div className="stat-value">{stats.participants}</div>
                </div>
                <div className="stat-card">
                  <h3>Total Registrations</h3>
                  <div className="stat-value">{stats.registrations}</div>
                </div>
              </div>

              <div style={{ marginTop: '30px' }}>
                <h3>Quick Actions</h3>
                <div className="btn-group">
                  <button className="btn btn-primary">Export Data</button>
                  <button className="btn btn-secondary">Generate Report</button>
                  <button className="btn btn-success">Backup Database</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h3>System Settings</h3>
              <div className="form-group">
                <label>System Name</label>
                <input type="text" defaultValue="Event Management System" />
              </div>
              <div className="form-group">
                <label>Default Event Capacity</label>
                <input type="number" defaultValue="100" />
              </div>
              <div className="form-group">
                <label>Enable Email Notifications</label>
                <select>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <button className="btn btn-success">Save Settings</button>
            </div>
          )}

          {activeTab === 'database' && (
            <div>
              <h3>Database Information</h3>
              <table className="table">
                <thead>
                  <tr>
                    <th>Table Name</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>admins</strong></td>
                    <td>Stores administrator credentials and information</td>
                  </tr>
                  <tr>
                    <td><strong>events</strong></td>
                    <td>Contains all event details (name, date, venue, capacity, etc.)</td>
                  </tr>
                  <tr>
                    <td><strong>participants</strong></td>
                    <td>Stores participant information and contact details</td>
                  </tr>
                  <tr>
                    <td><strong>registrations</strong></td>
                    <td>Junction table linking participants to events</td>
                  </tr>
                </tbody>
              </table>

              <div style={{ marginTop: '20px' }}>
                <h4>Database Features</h4>
                <ul style={{ lineHeight: '2' }}>
                  <li>✓ Foreign key constraints for data integrity</li>
                  <li>✓ Cascade delete for registrations</li>
                  <li>✓ Check constraints for capacity validation</li>
                  <li>✓ Indexes on frequently queried columns</li>
                  <li>✓ Transaction support for registration operations</li>
                  <li>✓ Automatic timestamp tracking</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  tabs: {
    display: 'flex',
    borderBottom: '2px solid #e0e0e0',
    marginBottom: '20px',
  },
  tab: {
    padding: '12px 24px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    color: '#666',
    transition: 'all 0.3s',
  },
  activeTab: {
    color: '#007bff',
    borderBottom: '2px solid #007bff',
    fontWeight: '600',
  },
  tabContent: {
    padding: '20px 0',
  },
};

export default AdminPanel;
