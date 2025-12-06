import User from "./model.js";
import bcrypt from "bcryptjs";
import { jwtTokenGenerator } from "../../utils/generateJWTtoken.js";
import { generateReferralCode } from "../../utils/generateReferralCode.js";
import Notification from "../notifications/model.js";
// Helper for consistent response format
const sendResponse = (res, status, success, message, data = null, error = null) => {
  return res.status(status).json({ success, message, data, error });
};

// ✅ REGISTER USER
export const RegisterUser = async (req, res) => {
  try {
    console.log("📥 Register user request received:", req.body);
    let { name, email, password, profileUrl} = req.body;

    // sanitize
    email = email?.trim()?.toLowerCase();

    if (!name || !email || !password ) {
      return sendResponse(res, 400, false, "All fields are required");
    }

    // check existing user
    const existingUser = await User.findOne({ $or: [{ email }] });
    if (existingUser) {
      return sendResponse(res, 400, false, `Email already exists`);
    }

   

    // password hash
    const hashedPassword = await bcrypt.hash(password, 10);
 // Generate referral code
    const myReferralCodeGen = generateReferralCode(name);

    // create user
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      myReferralCode: myReferralCodeGen,
      profileUrl: profileUrl || null,
      updatedAt: Date.now(),
    });

   
 
    // JWT Token
    const token = jwtTokenGenerator(newUser._id);

    // return user data
    const userData = {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      token,
      profileUrl: newUser.profileUrl,
      createdAt: newUser.createdAt,
      updatedAt: newUser.updatedAt,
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
      totalTeamCount: user.totalTeamCount,
      totalActiveTeamCount: user.totalActiveTeamCount,
      myTeamCount: user.myTeamCount,
    };

    return sendResponse(res, 200, true, "Login successful", {
      ...userData,
      notificationCount: await Notification.countDocuments({ userId: user._id, read: false }),
    });
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error logging in user", null, error.message);
  }
};

// ✅ LOGOUT USER
export const logoutUser = async (req, res) => {
  console.log("📥 Logout request received");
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
// ✅ GOOGLE LOGIN USER
export const googleLoginUser = async (req, res) => {
  console.log("📥 Google login request received:", req.body);

  try {
    let { email, name, profileUrl } = req.body || {};

    if (!email || !name) {
      return sendResponse(res, 400, false, "Email and name are required");
    }

    email = email.trim().toLowerCase();

    // 🔎 Check user exists
    let user = await User.findOne({ email });

    // 🔥 If NEW Google user → create new account
    if (!user) {
      const referralCode = generateReferralCode(name);

      user = await User.create({
        name,
        email,
        password: "google_oauth_dummy_passwordW$^%&R^&Y*U(", // dummy password
        myReferralCode: referralCode,
        profileUrl: profileUrl || null,
        updatedAt: Date.now(),
      });
    }

    // 🔥 Generate JWT Token
    const token = jwtTokenGenerator(user._id);

  

    return sendResponse(res, 200, true, "Google login successful", { token ,...user.toObject()});

  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error in Google login", null, error.message);
  }
};
// ✅ GET USER DETAILS
export const getUserDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return sendResponse(res, 404, false, "User not found");
    }
    return sendResponse(res, 200, true, "User details fetched successfully", {
      ...user.toObject(),
      notificationCount: await Notification.countDocuments({ userId, read: false }),
    });
  } catch (error) {
    console.error(error);
    return sendResponse(res, 500, false, "Error fetching user details", null, error.message);
  }
};