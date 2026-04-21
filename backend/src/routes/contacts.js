const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT * FROM contacts WHERE owner_id = ? ORDER BY name', [req.user.id]
  );
  res.json(rows);
});

router.post('/', auth, async (req, res) => {
  const { name, phone, sip_address, email, notes } = req.body;
  const [r] = await db.query(
    'INSERT INTO contacts (owner_id, name, phone, sip_address, email, notes) VALUES (?,?,?,?,?,?)',
    [req.user.id, name, phone, sip_address, email, notes]
  );
  res.status(201).json({ id: r.insertId });
});

router.put('/:id', auth, async (req, res) => {
  const { name, phone, sip_address, email, notes } = req.body;
  await db.query(
    'UPDATE contacts SET name=?, phone=?, sip_address=?, email=?, notes=? WHERE id=? AND owner_id=?',
    [name, phone, sip_address, email, notes, req.params.id, req.user.id]
  );
  res.json({ success: true });
});

router.delete('/:id', auth, async (req, res) => {
  await db.query('DELETE FROM contacts WHERE id=? AND owner_id=?', [req.params.id, req.user.id]);
  res.json({ success: true });
});

module.exports = router;
