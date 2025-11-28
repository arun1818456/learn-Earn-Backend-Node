import User from "../modules/user/model.js";

export const distributeTeamPayment = async (userId, amount) => {
  try {
    console.log(`🔁 Starting distribution for user ${userId}, amount ${amount}`);

    // Define distribution levels for each plan
    const distributionMap = {
      200: [80, 20, 10, 6, 2, 2],
      1000: [400, 100, 50, 30, 10, 10],
    };

    const plan = distributionMap[amount];
    if (!plan) {
      console.log(`⚠️ No distribution rule found for amount ${amount}`);
      return;
    }

    // Start with the activating user
    let currentUser = await User.findById(userId);
    if (!currentUser) {
      console.log("❌ User not found for distribution");
      return;
    }

    for (let level = 0; level < plan.length; level++) {
      const commission = plan[level];
      const uplineReffCode = currentUser.referredBy; // reference code of the person who referred this user

      if (!uplineReffCode) {
        console.log(`🚫 No upline found at level ${level + 1}, stopping.`);
        break;
      }

      // find the upline user by their referral code
      const uplineUser = await User.findOne({ myReferralCode: uplineReffCode });
      if (!uplineUser) {
        console.log(`⚠️ Upline user not found for level ${level + 1}`);
        break;
      }

      // ✅ safely add commission (ensures walletBalance is a number)
      uplineUser.balance = Number(uplineUser.balance || 0) + commission;
      await uplineUser.save({ validateBeforeSave: false }); // ⛔ prevents validation errors for missing fields like 'referredBy'

      console.log(`✅ Level ${level + 1}: Gave ₹${commission} to ${uplineUser.name || uplineUser._id}`);

      // stop if reached the top-level referrer
      if (uplineUser.myReferralCode === "APPUSER") {
        console.log(`🚫 Reached APPUSER at level ${level + 1}, stopping.`);
        break;
      }

      // move one level up
      currentUser = uplineUser;
    }

    console.log("🎯 Distribution complete.");
  } catch (error) {
    console.error("❌ Error in distributeTeamPayment:", error);
  }
};
