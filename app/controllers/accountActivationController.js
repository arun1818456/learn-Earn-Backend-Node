import Activation from "../models/activationModel.js";
import User from "../models/userModel.js";
import { distributeTeamPayment } from "../utils/teamPaymetDistribution.js";


export const addAccountActivation = async (req, res) => {
  console.log("📥 Account activation request received:", req.body);
  try {
    const { userId, amount, txnId } = req.body;

    // 🧾 Validate input
    if (!userId || !amount || !txnId) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields (userId, amount, txnId)",
      });
    }

    // 👤 Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 📅 Determine plan duration
    const expiresAt =
      Number(amount) === 1000
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 1 week (you mentioned 100 Rs = 1 week)

    // 💾 Save activation
    const txn = await Activation.create({
      userId,
      amount,
      transactionId: txnId,
      activatedAt: new Date(),
      expiresAt,
    });

    // 👤 Update user activation info
    await User.findByIdAndUpdate(
      userId,
      {
        isActivated: true,
        currentId: Number(amount) === 1000 ? "green" : "orange",
        planValidity: expiresAt,
      },
      { new: true }
    );
    await distributeTeamPayment(userId, Number(amount));
    // ✅ Response
    res.status(200).json({
      success: true,
      message: "Account activated successfully",
      txn,
    });
  } catch (error) {
    console.error("Account activation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save account activation",
      error: error.message,
    });
  }
};
