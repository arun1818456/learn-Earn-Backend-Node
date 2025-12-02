import Activation from "./model.js";
import User from "../user/model.js";
import notificationModel from "../notifications/model.js";
import { distributeTeamPayment } from "../../utils/teamPaymetDistribution.js";
import { sendPushNotification } from "../../utils/sendPush.js";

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
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 1 week (you mentioned 200 Rs = 1 week)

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
        currentId: Number(amount) === 1000 ? "green" : "orange",
        planValidity: expiresAt,
        currentLevel: user.currentLevel === 0 ? 1 : user.currentLevel,
      },
      { new: true }
    );
    // send Current User Payment SuccessFully And Update id 
    if (user.deviceToken) {
      await sendPushNotification(
        user.deviceToken,
        "Payment Successful 💰",
        `Your payment of ₹${amount} has been successfully processed.`,
        {
          type: "payment_success",
          amount: String(amount),
        }
      );
    }
    // addNotification user about activation
    await notificationModel.create({
      userId: user._id,
      title: "Account Activated 🎉",
      message: `Your account has been activated with a payment of ₹${amount}.`,
      type: "account_activation",
    });

    // 👥 Update upline's active team count and distribute team payment
   const userUpline = await User.findOne({ myReferralCode: user.referredBy });

if (userUpline) {
  const totalActiveTeamCount = userUpline.totalActiveTeamCount || 0;
  await User.findByIdAndUpdate(
    userUpline._id,
    {
      totalActiveTeamCount: totalActiveTeamCount + 1,
    },
    { new: true }
  );
}


    await distributeTeamPayment(userId, Number(amount));
    // ✅ Response
    res.status(200).json({
      success: true,
      data: {
        id: userId,
        isActivated: true,
        currentId: Number(amount) === 1000 ? "green" : "orange",
        planValidity: expiresAt,
        transaction: txn,
      },
      message: "Account activated successfully",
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
