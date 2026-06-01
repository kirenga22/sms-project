const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/auth');

// Get all products
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Insert product (only)
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, category, unit, unit_price, description } = req.body;
    if (!name || !unit_price) {
      return res.status(400).json({ message: 'Name and unit price are required.' });
    }

    const [result] = await db.query(
      'INSERT INTO products (name, category, unit, unit_price, description) VALUES (?, ?, ?, ?, ?)',
      [name, category, unit, unit_price, description]
    );

    res.status(201).json({ message: 'Product added successfully.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
