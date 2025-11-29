import cron from "node-cron";
import Notification from "../modules/notifications/model.js";
import moment from "moment";

// Runs every day at 12:00 AM (midnight)
cron.schedule("0 0 * * *", async () => {
    try {
        console.log("🗑 Start deleting old notifications...");
        const oneMonthAgo = moment().subtract(1, "months").toDate();
        const result = await Notification.deleteMany({
            createdAt: { $lte: oneMonthAgo }
        });
        console.log(`✔ Old notifications removed: ${result.deletedCount}`);
    } catch (err) {
        console.error("🔥 Error while deleting notifications:", err);
    }
}, {
    timezone: "Asia/Kolkata"   // (Optional) ensure correct Indian time zone
});
