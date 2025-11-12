const express = require("express");
const router = express.Router();
const sendSTK = require("../mpesa/stkPush");
const fs = require("fs");

const dbFile = "./database.json";

// Load DB helper
function readDB() {
  return JSON.parse(fs.readFileSync(dbFile));
}
function writeDB(data) {
  fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
}

// ✅ User initiates deposit
router.post("/deposit", async (req, res) => {
  const { phone, amount, user } = req.body;

  const formattedPhone = phone.replace(/^0/, "254");

  const stk = await sendSTK(formattedPhone, amount);

  res.json(stk);
});

// ✅ M-Pesa callback
router.post("/callback", (req, res) => {
  const callback = req.body;

  if (!callback.Body.stkCallback.CallbackMetadata) {
    return res.json({ status: "failed" });
  }

  const amount = callback.Body.stkCallback.CallbackMetadata.Item[0].Value;
  const phone = callback.Body.stkCallback.CallbackMetadata.Item[4].Value;

  let db = readDB();

  if (!db.balances[phone]) db.balances[phone] = 0;

  db.balances[phone] += Number(amount);
  writeDB(db);

  res.json({ message: "saved" });
});

// ✅ Check balance
router.get("/balance/:phone", (req, res) => {
  const db = readDB();
  const phone = req.params.phone;

  res.json({
    balance: db.balances[phone] || 0,
  });
});

module.exports = router;
