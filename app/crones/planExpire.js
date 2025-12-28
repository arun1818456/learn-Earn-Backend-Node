import cron from "node-cron";
import User from "../modules/user/model.js";
import Notification from "../modules/notifications/model.js";
import moment from "moment";
import { sendPushNotification } from "../utils/sendPush.js";
import activationModel from "../modules/activation/model.js";

cron.schedule("0 9,16 * * *", async () => { // At 09:00 AM and 04:00 PM every day for send Alert before plan expiry
  try {
    const start = moment().startOf("day").toDate();
    const end = moment().endOf("day").toDate();

    const expiringPlans = await User.find({
      planValidity: { $gte: start, $lte: end }
    });

    for (const user of expiringPlans) {
      const title = "Plan Expired Today ⚠️";
      const body = `Hello ${user.name}, your plan has expired today. Please renew to continue services.`;
      if (!user.deviceToken) continue;
      await sendPushNotification(
        user.deviceToken,
        title,
        body,
        {
          type: "plan_expired",
          userId: String(user._id),
        }
      );
      // Save to DB
      await Notification.create({
        userId: user._id,
        title,
        message: body,
        type: "plan_expired",
        read: false,
        createdAt: new Date(),
      });
    }

    // console.log("🔔 Cron Completed: Expiry notifications sent");
  } catch (err) {
    console.error("Cron Error:", err);
  }
});

////////// Check every minute //////////


cron.schedule("*/15 * * * *", async () => {   // Every 15 minutes check for plan expiry
  try {
    const today = moment().startOf("day").toDate();

    const expiringPlans = await User.find({
      planValidity: { $lte: today }   // plan validity passed OR today
    });

    for (const user of expiringPlans) {
      const title = "Plan Expired ⚠️";
      const body = `Hello ${user.name}, your plan has expired. Please renew to continue services.`;

      // 1️⃣ Send push notification
      if (user.deviceToken) {
        await sendPushNotification(
          user.deviceToken,
          title,
          body,
          {
            type: "plan_expired",
            userId: String(user._id),
          }
        );
      }

      // 2️⃣ Save notification in DB
      await Notification.create({
        userId: user._id,
        title,
        message: body,
        type: "plan_expired",
        read: false,
        createdAt: new Date(),
      });

      // 3️⃣ Update user data after expiry
      await User.findByIdAndUpdate(user._id, {
        currentId: "red",
        planValidity: null,
      });

      if (user.referredBy) {
        const uplineUser = await User.findOne({ myReferralCode: user.referredBy });
        if (uplineUser) {
          await User.findByIdAndUpdate(
            uplineUser._id,
            {
              $inc: { totalActiveTeamCount: -1 },
            },
            { new: true }
          );
        }
      }
      await activationModel.deleteMany({ userId: user._id });

      console.log(`✔ Updated expired user: ${user.name}`);
    }

    console.log("🔔 Cron Completed: Plan expiry notifications + user updates done");
  } catch (err) {
    console.error("Cron Error:", err);
  }
});

