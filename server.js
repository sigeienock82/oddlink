const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use("/api/pay", paymentRoutes);

// SERVER START
app.listen(5000, () => {
  console.log("MPesa backend running on port 5000");
});
