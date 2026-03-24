import { Server } from "socket.io";
import User from "../modules/user/model.js";
import Notification from "../modules/notifications/model.js";
let io;
const onlineUsers = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("🟢 Socket Connected:", socket.id);

    // frontend should emit: {"userId": "69342d0d843f50d8c1841e8e"}
    socket.on("socketIdUpdate", ({ userId }) => {
      const uid = userId.toString();
      onlineUsers.set(uid, socket.id);

      console.log("✅ User registered on socket:", {
        userId: uid,
        socketId: socket.id,
      });
    });


    socket.on("disconnect", () => {
      console.log("🔴 Socket Disconnected:", socket.id);
      [...onlineUsers.entries()].forEach(([key, value]) => {
        if (value === socket.id) {
          onlineUsers.delete(key);
        }
      });
    });
  });

  return io;
};

// 🔥 reusable wallet update emitter function
export const userDataUpdate = async (userId) => {
  try {
    const user = await User.findById(userId).select("-password");
    if (!user) return;

    const socketId = onlineUsers.get(userId);
    if (!socketId) return; // user offline

    io.to(socketId).emit("user_update_socket", {
      userId: user._id.toString(),
      balance: user.balance,
      totalEarnings: user.totalEarnings,
      adCoins: user.adCoins,
      name: user.name,
      email: user.email,
      updatedAt: new Date(),
    });

    console.log("📤 Wallet update sent for user:", userId);
  } catch (err) {
    console.log("❌ Socket Emit Error:", err);
  }
};

export const notificationAlert = async (userId) => {
  console.log("🔔 Notification alert for user:", userId);

  try {
    const user = await User.findById(userId).select("-password");
    if (!user) {
      console.log("❌ User not found");
      return;
    }

    const socketId = onlineUsers.get(userId.toString());
    console.log("🧩 Socket ID:", socketId);

    if (!socketId) {
      console.log("❌ User is offline or socketId missing");
      return;
    }

    const notificationCount = await Notification.countDocuments({
      userId,
      read: false,
    });

    console.log("📊 Notification Count:", notificationCount);

    io.to(socketId).emit("notifications_alert", {
      notificationCount,
    });

    console.log("📤 Notifications alert sent");
  } catch (err) {
    console.log("❌ Socket Emit Error:", err);
  }
};
