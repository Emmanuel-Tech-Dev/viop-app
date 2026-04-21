const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');
const ari    = require('../services/ariService');

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query('SELECT * FROM conferences ORDER BY created_at DESC');
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  const { name, room_number, pin, max_members } = req.body;
  const [r] = await db.query(
    'INSERT INTO conferences (name, room_number, pin, created_by, max_members) VALUES (?,?,?,?,?)',
    [name, room_number, pin, req.user.id, max_members || 10]
  );
  res.status(201).json({ id: r.insertId, room_number });
});

router.delete('/:id', auth, async (req, res) => {
  await db.query('DELETE FROM conferences WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

module.exports = router;
