const express = require('express');
const { pool } = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const STATUSES = [
  { label: 'pending', color: '#f59e0b' },
  { label: 'in-progress', color: '#3b82f6' },
  { label: 'completed', color: '#10b981' },
  { label: 'on-hold', color: '#ef4444' },
  { label: 'review', color: '#8b5cf6' },
];

const PRIORITIES = [
  { label: 'high', color: '#ef4444' },
  { label: 'medium', color: '#f59e0b' },
  { label: 'low', color: '#10b981' },
];

const getRandomStatus = () => {
  return STATUSES[Math.floor(Math.random() * STATUSES.length)];
};

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM todos'
    );
    const total = countResult[0].total;

    const [rows] = await pool.execute(
      `SELECT t.*, u.username 
       FROM todos t 
       JOIN users u ON t.user_id = u.id 
       ORDER BY t.created_at DESC 
       LIMIT ? OFFSET ?`,
      [String(limit), String(offset)]
    );

    res.json({
      todos: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, priority, due_date } = req.body;
    if (!title || title.trim().length === 0) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const validPriority = PRIORITIES.find((p) => p.label === priority);
    const p = validPriority || PRIORITIES[1]; // default to medium

    const status = getRandomStatus();
    const [result] = await pool.execute(
      'INSERT INTO todos (title, status, color, priority, due_date, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [title.trim(), status.label, status.color, p.label, due_date || null, req.userId]
    );

    const [rows] = await pool.execute(
      `SELECT t.*, u.username 
       FROM todos t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.id = ?`,
      [String(result.insertId)]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { status, priority, due_date } = req.body;

    const [rows] = await pool.execute(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Todo not found or unauthorized' });
    }

    const updates = [];
    const values = [];

    if (status) {
      const valid = STATUSES.find((s) => s.label === status);
      if (!valid) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      updates.push('status = ?', 'color = ?');
      values.push(valid.label, valid.color);
    }

    if (priority) {
      const valid = PRIORITIES.find((p) => p.label === priority);
      if (!valid) {
        return res.status(400).json({ message: 'Invalid priority' });
      }
      updates.push('priority = ?');
      values.push(valid.label);
    }

    if (due_date !== undefined) {
      updates.push('due_date = ?');
      values.push(due_date || null);
    }

    if (updates.length > 0) {
      values.push(req.params.id);
      await pool.execute(
        `UPDATE todos SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const [updated] = await pool.execute(
      `SELECT t.*, u.username 
       FROM todos t 
       JOIN users u ON t.user_id = u.id 
       WHERE t.id = ?`,
      [String(req.params.id)]
    );

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM todos WHERE id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Todo not found or unauthorized' });
    }

    await pool.execute('DELETE FROM todos WHERE id = ?', [req.params.id]);
    res.json({ message: 'Todo deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
