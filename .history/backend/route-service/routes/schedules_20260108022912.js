const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authMiddleware, isAdmin } = require('../middleware/auth');

// Get all schedules
router.get('/', async (req, res) => {
  try {
    console.log('[Schedules] Fetching all schedules...');
    const { route_id, date } = req.query;
    let query = `
      SELECT s.id, s.route_id, s.departure_time, 
             CAST(s.price AS DECIMAL(10,2)) as price, 
             s.duration, s.total_seats, s.available_seats,
             s.created_at, s.updated_at,
             r.origin, r.destination
      FROM schedules s
      JOIN routes r ON s.route_id = r.id
      WHERE 1=1
    `;
    const params = [];

    if (route_id) {
      query += ' AND s.route_id = ?';
      params.push(route_id);
    }

    if (date) {
      query += ' AND DATE(s.departure_time) = ?';
      params.push(date);
    }

    query += ' ORDER BY s.departure_time ASC';

    console.log('[Schedules] Executing query...');
    const [schedules] = await pool.query(query, params);
    console.log('[Schedules] Found', schedules.length, 'schedules');
    
    // Convert price to number
    const formattedSchedules = schedules.map(s => ({
      ...s,
      price: parseFloat(s.price)
    }));
    
    res.json({ success: true, data: formattedSchedules });
  } catch (error) {
    console.error('[Schedules] Error:', error.message);
    console.error('[Schedules] Stack:', error.stack);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Get schedule by ID
router.get('/:id', async (req, res) => {
  try {
    const [schedules] = await pool.query(
      `SELECT s.id, s.route_id, s.departure_time, 
              CAST(s.price AS DECIMAL(10,2)) as price, 
              s.duration, s.total_seats, s.available_seats,
              s.created_at, s.updated_at,
              r.origin, r.destination
       FROM schedules s
       JOIN routes r ON s.route_id = r.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    
    if (schedules.length === 0) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    const schedule = {
      ...schedules[0],
      price: parseFloat(schedules[0].price)
    };

    res.json({ success: true, data: schedule });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create schedule (Admin only)
router.post('/', authMiddleware, isAdmin, [
  body('route_id').isNumeric().withMessage('Route ID is required'),
  body('departure_time').notEmpty().withMessage('Departure time is required'),
  body('price').isNumeric().withMessage('Price is required'),
  body('duration').notEmpty().withMessage('Duration is required'),
  body('total_seats').isNumeric().withMessage('Total seats must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { route_id, departure_time, price, duration, total_seats } = req.body;

    const [result] = await pool.query(
      'INSERT INTO schedules (route_id, departure_time, price, duration, total_seats, available_seats) VALUES (?, ?, ?, ?, ?, ?)',
      [route_id, departure_time, price, duration, total_seats, total_seats]
    );

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      data: { id: result.insertId, route_id, departure_time, total_seats }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update schedule (Admin only)
router.put('/:id', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { departure_time, price, duration, total_seats, available_seats } = req.body;
    const updates = [];
    const values = [];

    if (departure_time) {
      updates.push('departure_time = ?');
      values.push(departure_time);
    }
    if (price) {
      updates.push('price = ?');
      values.push(price);
    }
    if (duration) {
      updates.push('duration = ?');
      values.push(duration);
    }
    if (total_seats) {
      updates.push('total_seats = ?');
      values.push(total_seats);
    }
    if (available_seats !== undefined) {
      updates.push('available_seats = ?');
      values.push(available_seats);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.params.id);
    const [result] = await pool.query(`UPDATE schedules SET ${updates.join(', ')} WHERE id = ?`, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    res.json({ success: true, message: 'Schedule updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete schedule (Admin only)
router.delete('/:id', authMiddleware, isAdmin, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM schedules WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Schedule not found' });
    }

    res.json({ success: true, message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
