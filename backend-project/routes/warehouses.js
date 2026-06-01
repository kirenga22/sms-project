const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/auth');

// Get all warehouses
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM warehouses ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Insert warehouse (only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, location, capacity, manager } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Warehouse name is required.' });
    }

    const [result] = await db.query(
      'INSERT INTO warehouses (name, location, capacity, manager) VALUES (?, ?, ?, ?)',
      [name, location, capacity || 0, manager]
    );

    res.status(201).json({ message: 'Warehouse added successfully.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
