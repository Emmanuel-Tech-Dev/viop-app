const router    = require('express').Router();
const db        = require('../config/db');
const auth      = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');
const ari       = require('../services/ariService');

router.use(auth, adminOnly);

router.get('/stats', async (req, res) => {
  const [[{ totalUsers }]]  = await db.query('SELECT COUNT(*) AS totalUsers FROM users');
  const [[{ totalCalls }]]  = await db.query('SELECT COUNT(*) AS totalCalls FROM call_logs');
  const [[{ missedCalls }]] = await db.query("SELECT COUNT(*) AS missedCalls FROM call_logs WHERE status='missed'");
  const [[{ totalVMs }]]    = await db.query('SELECT COUNT(*) AS totalVMs FROM voicemails');
  res.json({ totalUsers, totalCalls, missedCalls, totalVMs });
});

router.get('/active-calls', async (req, res) => {
  try {
    const channels = await ari.getActiveChannels();
    res.json(channels);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
