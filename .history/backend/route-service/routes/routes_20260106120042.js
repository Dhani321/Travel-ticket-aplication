const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { authMiddleware, isAdmin } = require('../middleware/auth');

// Get all routes (public)
router.get('/', async (req, res) => {
  try {
    const { origin, destination } = req.query;
    let query = 'SELECT * FROM routes WHERE 1=1';
    const params = [];

    if (origin) {
      query += ' AND origin LIKE ?';
      params.push(`%${origin}%`);
    }

    if (destination) {
      query += ' AND destination LIKE ?';
      params.push(`%${destination}%`);
    }

    const [routes] = await pool.query(query, params);
    res.json({ success: true, data: routes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get route by ID
router.get('/:id', async (req, res) => {
  try {
    const [routes] = await pool.query('SELECT * FROM routes WHERE id = ?', [req.params.id]);
    
    if (routes.length === 0) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    res.json({ success: true, data: routes[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create route (Admin only)
router.post('/', authMiddleware, isAdmin, [
  body('origin').notEmpty().withMessage('Origin is required'),
  body('destination').notEmpty().withMessage('Destination is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { origin, destination } = req.body;

    const [result] = await pool.query(
      'INSERT INTO routes (origin, destination) VALUES (?, ?)',
      [origin, destination]
    );

    res.status(201).json({
      success: true,
      message: 'Route created successfully',
      data: { id: result.insertId, origin, destination }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update route (Admin only)
router.put('/:id', authMiddleware, isAdmin, async (req, res) => {
  try {
    const { origin, destination, price, duration, description } = req.body;
    const updates = [];
    const values = [];

    if (origin) {
      updates.push('origin = ?');
      values.push(origin);
    }
    if (destination) {
      updates.push('destination = ?');
      values.push(destination);
    }
    if (price) {
      updates.push('price = ?');
      values.push(price);
    }
    if (duration) {
      updates.push('duration = ?');
      values.push(duration);
    }
    if (description) {
      updates.push('description = ?');
      values.push(description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.params.id);
    const [result] = await pool.query(`UPDATE routes SET ${updates.join(', ')} WHERE id = ?`, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    res.json({ success: true, message: 'Route updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete route (Admin only)
router.delete('/:id', authMiddleware, isAdmin, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM routes WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    res.json({ success: true, message: 'Route deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
