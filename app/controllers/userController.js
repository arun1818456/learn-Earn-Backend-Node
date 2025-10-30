import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import { jwtTokenGenerator } from "../utils/generateJWTtoken.js";
import { generateReferralCode } from "../utils/generateReferralCode.js";

// Helper for consistent response format
const sendResponse = (res, status, success, message, data = null, error = null) => {
  return res.status(status).json({ success, message, data, error });
};

// ✅ REGISTER USER
export const RegisterUser = async (req, res) => {
  try {
    let { name, email, password, phone, profileUrl, referredBy, deviceToken } = req.body;

    // sanitize
    email = email?.trim()?.toLowerCase();
    phone = phone?.trim();

    if (!name || !email || !password || !phone) {
      return sendResponse(res, 400, false, "All fields are required");
    }

    // check existing user
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      const conflict = existingUser.email === email ? "Email" : "Phone number";
      return sendResponse(res, 400, false, `${conflict} already exists`);
    }

    // ✅ referral check
    if (referredBy && referredBy !== "APPUSER") {
      const refUser = await User.findOne({ myReferralCode: referredBy });
      if (!refUser) {
        return sendResponse(res, 400, false, "Invalid referral code");
      }
    }

    // password hash
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // referral generation
    const myReferralCodeGen = generateReferralCode(name);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      referredBy,
      myReferralCode: myReferralCodeGen,
      deviceToken,
      profileUrl: profileUrl || null,
      updatedAt: Date.now(),
    });

    await newUser.save();

    const token = jwtTokenGenerator(newUser._id);

    const userData = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      token,
      deviceToken: newUser.deviceToken,
      referredBy: newUser.referredBy,
      myReferralCode: newUser.myReferralCode,
      profileUrl: newUser.profileUrl,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
      balance: newUser.balance,
      planValidity: newUser.planValidity,
      currentId: newUser.currentId,
    };

    return sendResponse(res, 200, true, "User registered successfully", userData);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error registering user", null, error.message);
  }
};


// ✅ LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { email, password, deviceToken } = req.body || {};

    if (!email || !password) {
      return sendResponse(res, 400, false, "Email and password are required");
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return sendResponse(res, 400, false, "Invalid email or password");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return sendResponse(res, 400, false, "Invalid email or password");

    user.deviceToken = deviceToken || user.deviceToken;
    await user.save();

    const token = jwtTokenGenerator(user._id);

    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      token,
      phone: user.phone,
      profileUrl: user.profileUrl,
      deviceToken: user.deviceToken,
      referredBy: user.referredBy,
      myReferralCode: user.myReferralCode,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      balance: user.balance,
      planValidity: user.planValidity,
      currentId: user.currentId,
    };

    return sendResponse(res, 200, true, "Login successful", userData);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error logging in user", null, error.message);
  }
};

// ✅ LOGOUT USER
export const logoutUser = async (req, res) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndUpdate(userId, { deviceToken: null });
    return sendResponse(res, 200, true, "Logout successful");
  } catch (error) {
    return sendResponse(res, 500, false, "Error logging out", null, error.message);
  }
};


// ✅ UPDATE USER
export const updateUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, profileUrl } = req.body || {};

    if (!name && !phone && !profileUrl) {
      return sendResponse(res, 400, false, "At least one field is required to update");
    }

    // phone duplicate check
    if (phone) {
      const existingUser = await User.findOne({ phone });
      if (existingUser && existingUser._id.toString() !== userId) {
        return sendResponse(res, 400, false, "Phone number already exists");
      }
    }

    const updateData = {
      ...(name && { name }),
      ...(phone && { phone }),
      ...(profileUrl && { profileUrl }),
      updatedAt: Date.now(),
    };

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true }).select("-password");


    const userData = {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      referredBy: updatedUser.referredBy,
      myReferralCode: updatedUser.myReferralCode,
      profileUrl: updatedUser.profileUrl,
      deviceToken: updatedUser.deviceToken,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
      balance: updatedUser.balance,
      planValidity: updatedUser.planValidity,
      currentId: updatedUser.currentId,
    };

    return sendResponse(res, 200, true, "User updated successfully", userData);
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error updating user", null, error.message);
  }
};