const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all active accounts
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM accounts WHERE deleted_at IS NULL'
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database execution error' });
  }
});

// GET accounts for one user
router.get('/user/:userId', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT *
       FROM accounts
       WHERE user_id = $1
       AND deleted_at IS NULL`,
      [req.params.userId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database retrieval error' });
  }
});

// CREATE account
router.post('/', async (req, res) => {
  const { user_id, account_type, balance } = req.body;

  try {
    const { rows } = await db.query(
      `INSERT INTO accounts
      (user_id, account_type, balance)
      VALUES ($1,$2,$3)
      RETURNING *`,
      [user_id, account_type, balance]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Account creation failed' });
  }
});

// SOFT DELETE account
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await db.query(
      `UPDATE accounts
       SET deleted_at = NOW()
       WHERE id = $1
       AND deleted_at IS NULL`,
      [req.params.id]
    );

    if (rowCount === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    res.json({
      message: 'Account soft deleted successfully'
    });
  } catch (err) {
    res.status(500).json({ error: 'Soft delete failed' });
  }
});

// ADMIN: View deleted accounts
router.get('/deleted/all', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM accounts WHERE deleted_at IS NOT NULL'
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database execution error' });
  }
});

module.exports = router;