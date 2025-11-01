import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import { jwtTokenGenerator } from "../utils/generateJWTtoken.js";
import { generateReferralCode } from "../utils/generateReferralCode.js";
import { updateUplineTeams } from "../utils/updateUplineTeams.js";
import Team from "../models/teamModel.js";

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

    // ✅ Referral check
    let parentId = null;
    if (referredBy && referredBy !== "APPUSER") {
      const refUser = await User.findOne({ myReferralCode: referredBy });
      if (!refUser) return sendResponse(res, 400, false, "Invalid referral code");
      parentId = refUser._id;
    }

    // password hash
    const hashedPassword = await bcrypt.hash(password, 10);

    // referral generation
    const myReferralCodeGen = generateReferralCode(name);

    // create user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      referredBy, // store referral code
      myReferralCode: myReferralCodeGen,
      deviceToken,
      profileUrl: profileUrl || null,
      updatedAt: Date.now(),
    });

    // 1️⃣ Create team record for new user
    await Team.create({
      userId: newUser._id,
      directReferrals: [],
      totalActiveTeamCount: 0,
      myTeamCount: 0,
      currentLevel: 0,
      totalTeamCount: 0,
    });

    // 2️⃣ Update upline teams recursively
    if (parentId) {
      await Team.findOneAndUpdate(
        { userId: parentId },
        {
          $addToSet: { directReferrals: newUser._id },
          $inc: { totalTeamCount: 1, myTeamCount: 1 },
        },
        { new: true }
      );
      await updateUplineTeams(parentId);
    }

    // JWT Token
    const token = jwtTokenGenerator(newUser._id);

    // return user data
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