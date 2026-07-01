const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all active users
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM users WHERE deleted_at IS NULL'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database execution error' });
  }
});

// GET single active user
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database retrieval error' });
  }
});

// CREATE user
router.post('/', async (req, res) => {
  const { name, email } = req.body;

  try {
    const { rows } = await db.query(
      `INSERT INTO users (name, email)
       VALUES ($1, $2)
       RETURNING *`,
      [name, email]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'User creation failed' });
  }
});

// SOFT DELETE user
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await db.query(
      `UPDATE users
       SET deleted_at = NOW()
       WHERE id = $1
       AND deleted_at IS NULL`,
      [req.params.id]
    );

    if (rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User soft deleted successfully'
    });
  } catch (err) {
    res.status(500).json({ error: 'Soft delete failed' });
  }
});

// ADMIN: View deleted users
router.get('/deleted/all', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM users WHERE deleted_at IS NOT NULL'
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database execution error' });
  }
});

module.exports = router;