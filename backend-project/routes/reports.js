const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verifyToken = require('../middleware/auth');

// Daily report
router.get('/daily', verifyToken, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];
    const [rows] = await db.query(`
      SELECT st.transaction_type, SUM(st.quantity) AS total_qty,
             SUM(st.total_amount) AS total_amount,
             p.name AS product_name, p.unit, w.name AS warehouse_name
      FROM stock_transactions st
      JOIN products p ON st.product_id = p.id
      JOIN warehouses w ON st.warehouse_id = w.id
      WHERE DATE(st.transaction_date) = ?
      GROUP BY st.product_id, st.warehouse_id, st.transaction_type
      ORDER BY st.transaction_type
    `, [date]);
    res.json({ period: 'daily', date, data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Weekly report
router.get('/weekly', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT st.transaction_type, SUM(st.quantity) AS total_qty,
             SUM(st.total_amount) AS total_amount,
             p.name AS product_name, p.unit, w.name AS warehouse_name,
             WEEK(st.transaction_date) AS week_num
      FROM stock_transactions st
      JOIN products p ON st.product_id = p.id
      JOIN warehouses w ON st.warehouse_id = w.id
      WHERE YEARWEEK(st.transaction_date, 1) = YEARWEEK(CURDATE(), 1)
      GROUP BY st.product_id, st.warehouse_id, st.transaction_type
      ORDER BY st.transaction_type
    `);
    res.json({ period: 'weekly', data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Monthly report
router.get('/monthly', verifyToken, async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().substring(0, 7);
    const [rows] = await db.query(`
      SELECT st.transaction_type, SUM(st.quantity) AS total_qty,
             SUM(st.total_amount) AS total_amount,
             p.name AS product_name, p.unit, w.name AS warehouse_name
      FROM stock_transactions st
      JOIN products p ON st.product_id = p.id
      JOIN warehouses w ON st.warehouse_id = w.id
      WHERE DATE_FORMAT(st.transaction_date, '%Y-%m') = ?
      GROUP BY st.product_id, st.warehouse_id, st.transaction_type
      ORDER BY st.transaction_type
    `, [month]);
    res.json({ period: 'monthly', month, data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

// Available stock report
router.get('/stock', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id, p.name, p.category, p.unit, p.unit_price,
             w.id AS warehouse_id, w.name AS warehouse_name,
             COALESCE(SUM(CASE WHEN st.transaction_type = 'stock_in' THEN st.quantity ELSE 0 END), 0) AS total_in,
             COALESCE(SUM(CASE WHEN st.transaction_type = 'stock_out' THEN st.quantity ELSE 0 END), 0) AS total_out,
             COALESCE(SUM(CASE WHEN st.transaction_type = 'stock_in' THEN st.quantity ELSE -st.quantity END), 0) AS available_stock
      FROM products p
      CROSS JOIN warehouses w
      LEFT JOIN stock_transactions st ON st.product_id = p.id AND st.warehouse_id = w.id
      GROUP BY p.id, w.id
      HAVING available_stock > 0
      ORDER BY p.name, w.name
    `);
    res.json({ period: 'available', data: rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.', error: err.message });
  }
});

module.exports = router;
