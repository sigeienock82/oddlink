const express = require('express');
const router = express.Router();
const pool = require('./db'); // Postgres pool
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// In-memory store for reset codes (for simulation)
// In production, store in DB with expiry
let resetCodes = {};

// Request password reset
router.post('/forgot-password', async (req, res) => {
  const { phone } = req.body;
  try {
    const result = await pool.query('SELECT id FROM users WHERE phone=$1', [phone]);
    if(result.rows.length === 0) {
      return res.json({ success: false, error: "Phone number not found." });
    }

    // Generate 6-digit reset code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    resetCodes[phone] = code;

    // Simulate sending SMS
    console.log(`Sending SMS to ${phone}: Your password reset code is ${code}`);

    res.json({ success: true, message: "Reset code sent to your phone." });
  } catch(err) {
    console.error(err);
    res.json({ success: false, error: "Server error." });
  }
});

// Verify code and reset password
router.post('/reset-password', async (req, res) => {
  const { phone, code, newPassword } = req.body;

  if(!resetCodes[phone] || resetCodes[phone] !== code) {
    return res.json({ success: false, error: "Invalid or expired code." });
  }

  if(newPassword.length < 5 || !/[a-zA-Z]/.test(newPassword)) {
    return res.json({ success: false, error: "Password must be at least 5 chars and include a letter." });
  }

  try {
    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password_hash=$1 WHERE phone=$2', [hashed, phone]);

    // Remove code after successful reset
    delete resetCodes[phone];

    res.json({ success: true, message: "Password reset successful." });
  } catch(err) {
    console.error(err);
    res.json({ success: false, error: "Server error." });
  }
});

module.exports = router;
