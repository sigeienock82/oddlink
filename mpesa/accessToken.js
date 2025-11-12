const axios = require("axios");
require("dotenv").config();

async function generateAccessToken() {
  const secret = Buffer.from(
    process.env.CONSUMER_KEY + ":" + process.env.CONSUMER_SECRET
  ).toString("base64");

  const url = 
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials";

  try {
    const { data } = await axios.get(url, {
      headers: { Authorization: `Basic ${secret}` },
    });
    return data.access_token;
  } catch (err) {
    console.log("Token Error:", err.response?.data);
    return null;
  }
}

module.exports = generateAccessToken;
