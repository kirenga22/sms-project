const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/auth');

// Get all transactions with joins
router.get('/', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT st.*, p.name AS product_name, p.unit, w.name AS warehouse_name
      FROM stock_transactions st
      JOIN products p ON st.product_id = p.id
      JOIN warehouses w ON st.warehouse_id = w.id
      ORDER BY st.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Get single transaction
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT st.*, p.name AS product_name, p.unit, w.name AS warehouse_name
      FROM stock_transactions st
      JOIN products p ON st.product_id = p.id
      JOIN warehouses w ON st.warehouse_id = w.id
      WHERE st.id = ?
    `, [req.params.id]);

    if (rows.length === 0) return res.status(404).json({ message: 'Transaction not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Create transaction
router.post('/', verifyToken, async (req, res) => {
  try {
    const { product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date } = req.body;
    if (!product_id || !warehouse_id || !transaction_type || !quantity || !unit_price || !transaction_date) {
      return res.status(400).json({ message: 'All required fields must be provided.' });
    }

    const [result] = await db.query(
      `INSERT INTO stock_transactions (product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date]
    );

    res.status(201).json({ message: 'Transaction recorded successfully.', id: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Update transaction
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date } = req.body;

    const [result] = await db.query(
      `UPDATE stock_transactions SET product_id=?, warehouse_id=?, transaction_type=?, quantity=?, unit_price=?, notes=?, transaction_date=?
       WHERE id=?`,
      [product_id, warehouse_id, transaction_type, quantity, unit_price, notes, transaction_date, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Delete transaction
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM stock_transactions WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
