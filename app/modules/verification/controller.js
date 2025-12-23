import express from "express";
import bodyParser from "body-parser";
import crypto from "crypto";
import userModel from "../user/model.js";
import notificationModel from "../notifications/model.js";
import { jwtTokenGenerator } from "../../utils/generateJWTtoken.js";
import { updateUplineTeams } from "../../utils/updateUplineTeams.js";
import { sendPushNotification } from "../../utils/sendPush.js";
import { notificationAlert } from "../../socket/socketIo.js";

const app = express();
app.use(bodyParser.json());

// In-memory OTP store (use Redis in production)
const otps = {};
const OTP_LENGTH = 4;
const OTP_TTL_MS = 2 * 60 * 1000; // 2 minutes

// Generate OTP
function generateOtp(length = OTP_LENGTH) {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, "0");
}


// 🚀 SEND OTP
export const sendOtp = async (req, res) => {
  const { phone } = req.body;

  if (!phone)
    return res.status(400).json({ success: false, message: "Phone is required" });

  try {
    // Check if phone already exists
    const exists = await userModel.findOne({ phone });
    if (exists)
      return res
        .status(400)
        .json({ success: false, message: "Phone number already exists" });

    // Create OTP
    const otp = generateOtp();
    const expiresAt = Date.now() + OTP_TTL_MS;

    otps[phone] = { otp, expiresAt, attempts: 0 };

    console.log(`OTP for ${phone}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: `OTP sent successfully (${otp})`,
      phone,
      expiresAt,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

//
// 🚀 VERIFY OTP
//
export const verifyOtp = (req, res) => {
  const { phone, otp } = req.body;

  if (!phone || !otp)
    return res.status(400).json({
      success: false,
      message: "Phone and OTP required"
    });

  const record = otps[phone];

  if (!record)
    return res
      .status(400)
      .json({ success: false, message: "No OTP found for this number" });

  if (Date.now() > record.expiresAt) {
    delete otps[phone];
    return res.status(400).json({ success: false, message: "OTP expired" });
  }

  record.attempts++;
  if (record.attempts > 5) {
    delete otps[phone];
    return res.status(429).json({ success: false, message: "Too many attempts" });
  }

  if (record.otp !== otp)
    return res.status(400).json({ success: false, message: "Invalid OTP" });

  delete otps[phone];
  return res.json({ success: true, message: "OTP verified" });
};

//
// 🚀 SUBMIT VERIFICATION + REFERRAL LOGIC
//
export const submitVerification = async (req, res) => {
  console.log("Submit Verification Called", req.body);
  console.log("Authenticated User ID:", req.user.id);

  const { phone, referredBy, deviceToken } = req.body;
  const userId = req.user.id;

  // VALIDATION
  if (!userId || !phone || !deviceToken) {
    return res.status(400).json({
      success: false,
      message: "userId, phone, and deviceToken are required",
    });
  }

  try {
    // CHECK IF PHONE ALREADY USED
    const phoneExists = await userModel.findOne({ phone });
    if (phoneExists && phoneExists._id.toString() !== userId) {
      return res.status(400).json({ success: false, message: "Phone already in use" });
    }

    // Handle referral
    let uplineUser = null;

    if (referredBy && referredBy !== "APPUSER") {
      uplineUser = await userModel.findOne({ myReferralCode: referredBy });

      if (!uplineUser) {
        return res.status(400).json({
          success: false,
          message: "Invalid referral code"
        });
      }
    }

    const token = jwtTokenGenerator(userId);

    // UPDATE USER INFO
    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      {
        phone,
        referredBy,
        deviceToken,
        updatedAt: Date.now(),
      },
      { new: true }
    )
      .select("-password")
      .populate("directReferrals", "name email phone profileUrl currentId");

    // UPDATE UPLINE STRUCTURE ONLY IF REFERRAL EXIST
    if (uplineUser) {
      await userModel.findByIdAndUpdate(
        uplineUser._id,
        {
          $addToSet: { directReferrals: updatedUser._id },
          $inc: { myTeamCount: 1, totalTeamCount: 1 },
        },
        { new: true }
      );

      await updateUplineTeams(uplineUser._id);

      // SEND PUSH NOTIFICATION TO UPLINE
      if (uplineUser?.deviceToken) {
        await sendPushNotification(
          uplineUser.deviceToken,
          "New Referral Joined 🎉",
          `${updatedUser.name} just signed up using your referral code.`,
          {
            type: "new_referral",
            userId: updatedUser._id.toString(),
          }
        );
        console.log("📤 Push Notification sent to upline:", uplineUser.name);
      }


      // add notification to upline's notifications array
      notificationModel.create({
        userId: uplineUser._id,
        title: "New Referral Joined 🎉",
        message: `${updatedUser.name} just signed up using your referral code.`,
        type: "new_referral",
      });

      // add notification to new user's notifications collection
      notificationModel.create({
        userId: updatedUser._id,
        title: "Welcome Aboard! 🎉",
        message: `You have successfully joined using the referral code of ${uplineUser.name}.`,
        type: "new_join",
      });
    }
    if (referredBy === "APPUSER") {
      // add notification to new user's notifications collection
      notificationModel.create({
        userId: updatedUser._id,
        title: "Welcome Aboard! 🎉",
        message: `You have successfully joined the app.`,
        type: "new_join",
      });
    }
    console.log("Upline user found for referral:", uplineUser.name);
    // Emit notification alert via socket
    await notificationAlert(String(uplineUser._id));
    // FINAL RESPONSE
    return res.json({
      success: true,
      message: "Verification submitted successfully",
      user: {
        ...updatedUser.toObject(),
        token,
      }
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};


