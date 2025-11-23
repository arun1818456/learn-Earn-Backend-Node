import admin from "../firebase.js";

export const sendPushNotification = async (fcmToken, title, body, data = {}) => {
  const message = {
    token: fcmToken,
    notification: {
      title,
      body,
    },
    data,
    android: { priority: "high" },
    apns: { payload: { aps: { sound: "default" } } },
  };

  try {
    return await admin.messaging().send(message);
  } catch (err) {
    console.error("🔥 Push notification error:", err);
  }
};
