import User from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const RegisterUser = async (req, res) => {
  console.log(">>>>>>>>RegisterUser called with body:", req.body);
    try {
        const { name, email, password, phone, profileUrl, referCode ,deviceToken} = req.body;

        // check if user already exists (by email or phone)
        const existingUser = await User.findOne({
            $or: [{ email }, { phone }]
        });
        if (existingUser) {
            const conflict = existingUser.email === email ? "Email" : "Phone number";
            return res.status(400).json({ message: `${conflict} already exists` });
        }
        // check if refferCode exists
        // const myref = "AppUser"; // default reffer code
        // if(!refferCode) req.body.refferCode=myref;
        if (referCode != "APPUSER"&& referCode) {
            const refUser = await User.findOne({ referCode });
            if (!refUser) {
                return res.status(400).json({ success: false, message: "Invalid referCode" });
            }
        }


        // hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // create user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            referCode,
            phone,
            deviceToken,
            updatedAt: Date.now(),
            profileUrl: profileUrl || null
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                deviceToken: newUser.deviceToken,
                referCode: newUser.referCode,
                profileUrl: newUser.profileUrl,
                createdAt: newUser.createdAt,
                updatedAt: newUser.updatedAt,
                balance: newUser.balance,
                planValidity: newUser.planValidity,
                currentId:newUser.currentId,
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({success: false, message: `Error registering user`, error: error.message });
    }
};


export const loginUser = async (req, res) => {
  console.log(">>>>>>>>USER login called with body:", req.body);
  try {
    // ✅ Safe destructuring with default empty object
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Optional: create JWT token
    const payload = { user: { id: user._id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });

    // Successful login
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        token: token,
        phone: user.phone,
        profileUrl: user.profileUrl,
        deviceToken: user.deviceToken,
        refferCode: user.refferCode,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        balance:user.balance,
        planValidity:user.planValidity,
        currentId:user.currentId,
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Error logging in user", error: error.message });
  }
};

// Logout
export const logoutUser = async (req, res) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndUpdate(userId, { deviceToken: null });
    res.status(200).json({ success: true, message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error logging out", error: error.message });
  }
};

// Update
export const updateUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, profileUrl } = req.body || {};

    if (!name && !phone && !profileUrl) {
      return res.status(400).json({ success: false, message: "At least one field is required to update" });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (profileUrl) updateData.profileUrl = profileUrl;
    updateData.updatedAt = Date.now();

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true });

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        profileUrl: updatedUser.profileUrl,
        deviceToken: updatedUser.deviceToken,
        refferCode: updatedUser.refferCode,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
         balance:updatedUser.balance,
        planValidity:updatedUser.planValidity,
        currentId:updatedUser.currentId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating user", error: error.message });
  }
};