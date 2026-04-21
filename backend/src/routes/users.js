const router = require("express").Router();
const bcrypt = require("bcrypt");
const db = require("../config/db");
const auth = require("../middleware/auth");
const adminOnly = require("../middleware/adminOnly");
const sipConfig = require("../services/sipConfigService");

// GET /api/users
router.get("/", auth, adminOnly, async (req, res) => {
  const [rows] = await db.query(
    "SELECT id, name, email, role, sip_extension, is_active, created_at FROM users",
  );
  res.json(rows);
});

// POST /api/users
router.post("/", auth, adminOnly, async (req, res) => {
  const { name, email, password, role, sip_extension, sip_password } = req.body;
  if (!name || !email || !password || !sip_extension || !sip_password)
    return res.status(400).json({ error: "All fields required" });

  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, password_hash, role, sip_extension, sip_password) VALUES (?,?,?,?,?,?)",
      [name, email, hash, role || "user", sip_extension, sip_password],
    );

    // Dynamically add to Asterisk
    sipConfig.addExtension(sip_extension, sip_password, name);
    sipConfig.addVoicemail(sip_extension, name);
    await sipConfig.reloadSIP();
    await sipConfig.reloadVoicemail();

    res.status(201).json({ id: result.insertId, name, email, sip_extension });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id
router.put("/:id", auth, adminOnly, async (req, res) => {
  const { name, email, role, is_active } = req.body;
  await db.query(
    "UPDATE users SET name=?, email=?, role=?, is_active=? WHERE id=?",
    [name, email, role, is_active, req.params.id],
  );
  res.json({ success: true });
});

// DELETE /api/users/:id
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [
      req.params.id,
    ]);
    if (!rows[0]) return res.status(404).json({ error: "User not found" });

    const { sip_extension } = rows[0];

    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);

    // Dynamically remove from Asterisk
    sipConfig.removeExtension(sip_extension);
    sipConfig.removeVoicemail(sip_extension);
    await sipConfig.reloadSIP();

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
