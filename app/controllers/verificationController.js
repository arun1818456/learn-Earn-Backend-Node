import express from "express";
import bodyParser from "body-parser";
import crypto from "crypto";
import User from "../models/userModel.js";

const app = express();
app.use(bodyParser.json());

// In-memory store (dummy only, production = Redis/DB)
const otps = {};
const OTP_LENGTH = 6;
const OTP_TTL_MS = 2 * 60 * 1000; // 2 minutes

function generateOtp(length = OTP_LENGTH) {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, "0");
}

// Send OTP

 const sendOtp = async (req, res) => {
  const { phone } = req.body;

  if (!phone) return res.status(400).json({ success: false, message: "Phone required" });

  try {
    // Check if user already exists
    const user = await User.findOne({ phone });
    if (user) {
      return res.status(400).json({ success: false, message: "Phone number already exists" });
    }

    // Generate OTP
    const otp = generateOtp();
    const expiresAt = Date.now() + OTP_TTL_MS;
    otps[phone] = { otp, expiresAt, attempts: 0 };

    console.log(`OTP for ${phone} is ${otp}`); // dummy OTP for testing

    return res.json({ success: true, message: `OTP sent (dummy). ${otp}`, phone, expiresAt });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};


// Verify OTP
const verifyOtp = (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ success: false, message: "phone and otp required" });

  const record = otps[phone];
  if (!record) return res.status(400).json({ success: false, message: "No OTP requested for this phone" });

  if (Date.now() > record.expiresAt) {
    delete otps[phone];
    return res.status(400).json({ success: false, message: "OTP expired" });
  }

  record.attempts = (record.attempts || 0) + 1;
  if (record.attempts > 5) {
    delete otps[phone];
    return res.status(429).json({ success: false, message: "Too many wrong attempts" });
  }

  if (record.otp === String(otp)) {
    delete otps[phone];
    return res.json({ success: true, message: "Phone verified" });
  } else {
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }
}

export { sendOtp, verifyOtp };