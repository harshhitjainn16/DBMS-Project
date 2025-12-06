const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Get all events
router.get('/', async (req, res) => {
  try {
    const { status, category, search } = req.query;
    let query = 'SELECT * FROM events WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (event_name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY event_date ASC';

    const [events] = await db.query(query, params);
    res.json({ success: true, data: events });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single event by ID
router.get('/:id', async (req, res) => {
  try {
    const [events] = await db.query(
      'SELECT * FROM events WHERE event_id = ?',
      [req.params.id]
    );

    if (events.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, data: events[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new event
router.post('/', async (req, res) => {
  try {
    const {
      event_name,
      description,
      event_date,
      event_time,
      venue,
      capacity,
      category,
      created_by
    } = req.body;

    const [result] = await db.query(
      `INSERT INTO events 
      (event_name, description, event_date, event_time, venue, capacity, category, created_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [event_name, description, event_date, event_time, venue, capacity, category, created_by || 1]
    );

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: { event_id: result.insertId }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update event
router.put('/:id', async (req, res) => {
  try {
    const {
      event_name,
      description,
      event_date,
      event_time,
      venue,
      capacity,
      category,
      status
    } = req.body;

    const [result] = await db.query(
      `UPDATE events SET 
        event_name = ?, 
        description = ?, 
        event_date = ?, 
        event_time = ?, 
        venue = ?, 
        capacity = ?, 
        category = ?,
        status = ?
      WHERE event_id = ?`,
      [event_name, description, event_date, event_time, venue, capacity, category, status, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, message: 'Event updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete event
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM events WHERE event_id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get event statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const [stats] = await db.query(`
      SELECT 
        COUNT(*) AS total_events,
        SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) AS upcoming_events,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_events,
        SUM(registered_count) AS total_registrations,
        ROUND(AVG(registered_count), 2) AS avg_registrations_per_event
      FROM events
    `);

    res.json({ success: true, data: stats[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
