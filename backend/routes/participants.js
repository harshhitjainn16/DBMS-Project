const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all participants
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM participants WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC';

    const [participants] = await db.query(query, params);
    res.json({ success: true, data: participants });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single participant by ID
router.get('/:id', async (req, res) => {
  try {
    const [participants] = await db.query(
      'SELECT * FROM participants WHERE participant_id = ?',
      [req.params.id]
    );

    if (participants.length === 0) {
      return res.status(404).json({ success: false, message: 'Participant not found' });
    }

    res.json({ success: true, data: participants[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new participant
router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, age, gender } = req.body;

    // Check if email already exists
    const [existing] = await db.query(
      'SELECT * FROM participants WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email already registered' 
      });
    }

    const [result] = await db.query(
      `INSERT INTO participants 
      (first_name, last_name, email, phone, age, gender) 
      VALUES (?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, email, phone, age, gender]
    );

    res.status(201).json({
      success: true,
      message: 'Participant registered successfully',
      data: { participant_id: result.insertId }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update participant
router.put('/:id', async (req, res) => {
  try {
    const { first_name, last_name, email, phone, age, gender } = req.body;

    const [result] = await db.query(
      `UPDATE participants SET 
        first_name = ?, 
        last_name = ?, 
        email = ?, 
        phone = ?, 
        age = ?, 
        gender = ?
      WHERE participant_id = ?`,
      [first_name, last_name, email, phone, age, gender, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Participant not found' });
    }

    res.json({ success: true, message: 'Participant updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete participant
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM participants WHERE participant_id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Participant not found' });
    }

    res.json({ success: true, message: 'Participant deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get participant's event history
router.get('/:id/events', async (req, res) => {
  try {
    const [events] = await db.query(
      `SELECT 
        e.event_id,
        e.event_name,
        e.event_date,
        e.event_time,
        e.venue,
        r.registration_date,
        r.status,
        r.payment_status
      FROM registrations r
      JOIN events e ON r.event_id = e.event_id
      WHERE r.participant_id = ?
      ORDER BY e.event_date DESC`,
      [req.params.id]
    );

    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
