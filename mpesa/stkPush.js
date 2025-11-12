const axios = require("axios");
const generateAccessToken = require("./accessToken");

async function sendSTK(phone, amount) {
  const token = await generateAccessToken();

  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, 14);

  const shortcode = process.env.SHORTCODE;
  const pass = Buffer.from(shortcode + process.env.PASSKEY + timestamp).toString("base64");

  const payload = {
    BusinessShortCode: shortcode,
    Password: pass,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: amount,
    PartyA: phone,
    PartyB: shortcode,
    PhoneNumber: phone,
    CallBackURL: process.env.CALLBACK_URL,
    AccountReference: "SEC_ODDS",
    TransactionDesc: "Balance Top-up"
  };

  try {
    const { data } = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      payload,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return data;
  } catch (err) {
    console.log("STK Error:", err.response?.data);
    return { error: true, message: err.response?.data };
  }
}

module.exports = sendSTK;
