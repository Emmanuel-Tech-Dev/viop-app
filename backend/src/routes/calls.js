const router = require('express').Router();
const db     = require('../config/db');
const auth   = require('../middleware/auth');
const ari    = require('../services/ariService');

// GET /api/calls — call history
router.get('/', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT cl.*, 
       u1.name AS caller_name, 
       u2.name AS callee_name
     FROM call_logs cl
     LEFT JOIN users u1 ON cl.caller_id = u1.id
     LEFT JOIN users u2 ON cl.callee_id = u2.id
     WHERE cl.caller_id = ? OR cl.callee_id = ?
     ORDER BY cl.started_at DESC LIMIT 100`,
    [req.user.id, req.user.id]
  );
  res.json(rows);
});

// POST /api/calls/originate
router.post('/originate', auth, async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ error: 'to extension required' });

  try {
    const channel = await ari.originateCall(req.user.extension, to);

    // Log the call attempt
    await db.query(
      `INSERT INTO call_logs (caller_id, caller_ext, callee_ext, status, direction, started_at)
       VALUES (?, ?, ?, 'missed', 'outbound', NOW())`,
      [req.user.id, req.user.extension, to]
    );

    res.json({ channelId: channel.id, status: 'ringing' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/calls/:channelId — hang up
router.delete('/:channelId', auth, async (req, res) => {
  try {
    await ari.hangupChannel(req.params.channelId);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
