const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all registrations
router.get('/', async (req, res) => {
  try {
    const { event_id, participant_id, status } = req.query;
    let query = `
      SELECT 
        r.*,
        e.event_name,
        e.event_date,
        e.venue,
        p.first_name,
        p.last_name,
        p.email,
        p.phone
      FROM registrations r
      JOIN events e ON r.event_id = e.event_id
      JOIN participants p ON r.participant_id = p.participant_id
      WHERE 1=1
    `;
    const params = [];

    if (event_id) {
      query += ' AND r.event_id = ?';
      params.push(event_id);
    }

    if (participant_id) {
      query += ' AND r.participant_id = ?';
      params.push(participant_id);
    }

    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }

    query += ' ORDER BY r.registration_date DESC';

    const [registrations] = await db.query(query, params);
    res.json({ success: true, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single registration by ID
router.get('/:id', async (req, res) => {
  try {
    const [registrations] = await db.query(
      `SELECT 
        r.*,
        e.event_name,
        e.event_date,
        e.venue,
        p.first_name,
        p.last_name,
        p.email,
        p.phone
      FROM registrations r
      JOIN events e ON r.event_id = e.event_id
      JOIN participants p ON r.participant_id = p.participant_id
      WHERE r.registration_id = ?`,
      [req.params.id]
    );

    if (registrations.length === 0) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.json({ success: true, data: registrations[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new registration
router.post('/', async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const { event_id, participant_id, payment_status } = req.body;

    // Check if event exists and has capacity
    const [events] = await connection.query(
      'SELECT * FROM events WHERE event_id = ?',
      [event_id]
    );

    if (events.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const event = events[0];
    
    if (event.registered_count >= event.capacity) {
      await connection.rollback();
      return res.status(400).json({ 
        success: false, 
        message: 'Event is full' 
      });
    }

    // Check if already registered
    const [existing] = await connection.query(
      'SELECT * FROM registrations WHERE event_id = ? AND participant_id = ?',
      [event_id, participant_id]
    );

    if (existing.length > 0) {
      await connection.rollback();
      return res.status(400).json({ 
        success: false, 
        message: 'Already registered for this event' 
      });
    }

    // Create registration
    const [result] = await connection.query(
      `INSERT INTO registrations 
      (event_id, participant_id, payment_status) 
      VALUES (?, ?, ?)`,
      [event_id, participant_id, payment_status || 'pending']
    );

    // Update event registered count
    await connection.query(
      'UPDATE events SET registered_count = registered_count + 1 WHERE event_id = ?',
      [event_id]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { registration_id: result.insertId }
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, error: error.message });
  } finally {
    connection.release();
  }
});

// Update registration status
router.put('/:id', async (req, res) => {
  try {
    const { status, payment_status } = req.body;

    const [result] = await db.query(
      `UPDATE registrations SET 
        status = ?, 
        payment_status = ?
      WHERE registration_id = ?`,
      [status, payment_status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    res.json({ success: true, message: 'Registration updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Cancel registration
router.delete('/:id', async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    // Get registration details
    const [registrations] = await connection.query(
      'SELECT * FROM registrations WHERE registration_id = ?',
      [req.params.id]
    );

    if (registrations.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    const registration = registrations[0];

    // Delete registration
    await connection.query(
      'DELETE FROM registrations WHERE registration_id = ?',
      [req.params.id]
    );

    // Update event registered count
    await connection.query(
      'UPDATE events SET registered_count = registered_count - 1 WHERE event_id = ?',
      [registration.event_id]
    );

    await connection.commit();

    res.json({ success: true, message: 'Registration cancelled successfully' });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, error: error.message });
  } finally {
    connection.release();
  }
});

module.exports = router;
