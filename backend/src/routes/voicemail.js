const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');
const path   = require('path');
const fs     = require('fs');

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM voicemails WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

router.get('/:id/audio', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM voicemails WHERE id=? AND user_id=?',
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.resolve(rows[0].file_path));
});

router.put('/:id/read', auth, async (req, res) => {
  await db.query(
    'UPDATE voicemails SET is_read=TRUE WHERE id=? AND user_id=?',
    [req.params.id, req.user.id]
  );
  res.json({ success: true });
});

router.delete('/:id', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM voicemails WHERE id=? AND user_id=?',
    [req.params.id, req.user.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Not found' });
  if (fs.existsSync(rows[0].file_path)) fs.unlinkSync(rows[0].file_path);
  await db.query('DELETE FROM voicemails WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

module.exports = router;
