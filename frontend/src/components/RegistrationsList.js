import React, { useState, useEffect } from 'react';
import { registrationsAPI, eventsAPI, participantsAPI } from '../services/api';

function RegistrationsList() {
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [eventFilter, setEventFilter] = useState('');
  const [formData, setFormData] = useState({
    event_id: '',
    participant_id: '',
    payment_status: 'pending',
  });

  useEffect(() => {
    loadData();
  }, [eventFilter]);

  const loadData = async () => {
    try {
      const params = {};
      if (eventFilter) params.event_id = eventFilter;

      const [regsRes, eventsRes, partsRes] = await Promise.all([
        registrationsAPI.getAll(params),
        eventsAPI.getAll(),
        participantsAPI.getAll(),
      ]);

      setRegistrations(regsRes.data.data);
      setEvents(eventsRes.data.data);
      setParticipants(partsRes.data.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await registrationsAPI.create(formData);
      alert('Registration successful!');
      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      alert('Error: ' + (error.response?.data?.message || 'Registration failed'));
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this registration?')) {
      try {
        await registrationsAPI.delete(id);
        alert('Registration cancelled successfully!');
        loadData();
      } catch (error) {
        alert('Error cancelling registration: ' + error.response?.data?.message);
      }
    }
  };

  const handleStatusUpdate = async (id, status, payment_status) => {
    try {
      await registrationsAPI.update(id, { status, payment_status });
      alert('Registration status updated!');
      loadData();
    } catch (error) {
      alert('Error updating status: ' + error.response?.data?.message);
    }
  };

  const resetForm = () => {
    setFormData({
      event_id: '',
      participant_id: '',
      payment_status: 'pending',
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (loading) {
    return <div className="loading">Loading registrations...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Registrations Management</h2>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          + New Registration
        </button>
      </div>

      {/* Filter */}
      <div className="search-bar">
        <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)}>
          <option value="">All Events</option>
          {events.map((event) => (
            <option key={event.event_id} value={event.event_id}>
              {event.event_name}
            </option>
          ))}
        </select>
      </div>

      {/* Registrations Table */}
      <div className="card">
        {registrations.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Event</th>
                <th>Participant</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Date</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg.registration_id}>
                  <td>{reg.registration_id}</td>
                  <td>{reg.event_name}</td>
                  <td>{`${reg.first_name} ${reg.last_name}`}</td>
                  <td>{reg.email}</td>
                  <td>{reg.phone || 'N/A'}</td>
                  <td>{new Date(reg.registration_date).toLocaleDateString()}</td>
                  <td>
                    <select
                      value={reg.status}
                      onChange={(e) =>
                        handleStatusUpdate(
                          reg.registration_id,
                          e.target.value,
                          reg.payment_status
                        )
                      }
                      style={{ padding: '4px', fontSize: '12px' }}
                    >
                      <option value="registered">Registered</option>
                      <option value="attended">Attended</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <select
                      value={reg.payment_status}
                      onChange={(e) =>
                        handleStatusUpdate(
                          reg.registration_id,
                          reg.status,
                          e.target.value
                        )
                      }
                      style={{ padding: '4px', fontSize: '12px' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </td>
                  <td>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => handleCancel(reg.registration_id)}
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <h3>No registrations found</h3>
            <p>Start by creating a new registration</p>
          </div>
        )}
      </div>

      {/* Modal for New Registration */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>New Registration</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Select Event *</label>
                <select
                  name="event_id"
                  value={formData.event_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose an event...</option>
                  {events
                    .filter((e) => e.status === 'upcoming')
                    .map((event) => (
                      <option key={event.event_id} value={event.event_id}>
                        {event.event_name} - {new Date(event.event_date).toLocaleDateString()} 
                        ({event.registered_count}/{event.capacity})
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-group">
                <label>Select Participant *</label>
                <select
                  name="participant_id"
                  value={formData.participant_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a participant...</option>
                  {participants.map((participant) => (
                    <option
                      key={participant.participant_id}
                      value={participant.participant_id}
                    >
                      {participant.first_name} {participant.last_name} - {participant.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Payment Status</label>
                <select
                  name="payment_status"
                  value={formData.payment_status}
                  onChange={handleChange}
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="btn-group">
                <button type="submit" className="btn btn-success">
                  Register
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegistrationsList;
