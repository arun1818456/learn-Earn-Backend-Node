import Transaction from "../models/Transaction.js";
import User from "../models/userModel.js";

export const saveTransaction = async (req, res) => {
  try {
    console.log("Saving transaction with data:", req.body);
    const { userId, amount, type, description, paymentMethod, txnId } = req.body;

    // 🧾 Validate
    if (!userId || !amount || !type) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // 👤 Find user
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // 💰 Optional: update wallet
    if (type === "CREDIT") {
      user.walletBalance = (user.walletBalance || 0) + amount;
    } else if (type === "DEBIT") {
      user.walletBalance = (user.walletBalance || 0) - amount;
    }
    await user.save();

    // 🧾 Save transaction
    const txn = await Transaction.create({
      userId,
      type,
      amount,
      description,
      paymentMethod,
      status: "SUCCESS",
      txnId: txnId,
    });

    // ✅ Response
    res.json({
      success: true,
      message: "Transaction saved successfully",
      txn,
      walletBalance: user.walletBalance,
    });
  } catch (error) {
    console.error("Transaction error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to save transaction" });
  }
};


export const getUserTransactions = async (req, res) => {
    try {
        const userId = req.user.id; // from auth middleware

        const transactions = await Transaction.find({ userId })
            .sort({ createdAt: -1 }); // latest first

        res.json({ success: true, transactions });
    } catch (error) {
        console.error("Fetch transactions error:", error);
        res.status(500).json({ success: false, message: "Failed to fetch transactions" });
    }
};


