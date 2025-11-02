import dotenv from "dotenv";
dotenv.config(); // ✅ Load .env FIRST

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import dbConnect from "./app/config/dbConnect.js";
import userRoutes from "./app/routes/userRoutes.js";
import verificationRoutes from "./app/routes/verificationRoutes.js";
import teamRoutes from "./app/routes/teamRoutes.js";
import transactionRoutes from "./app/routes/transactionRoutes.js";
import accountActivationRoutes from "./app/routes/accountActivationsRoutes.js";
// ✅ Prepare mongoose for Mongoose 7+
mongoose.set("strictQuery", true);

// Initialize app
const app = express();

// ✅ Middlewares
app.use(cors()); // optional but recommended
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Connect Database
dbConnect();

// ✅ Routes
app.use("/api/verify", verificationRoutes);
app.use("/api/user", userRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/v1/", transactionRoutes);
app.use("/api/v1/", accountActivationRoutes);

// ✅ Base route (health check)
app.get("/", (req, res) => {
  res.send("✅ Server is up and running...");
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

// ✅ Optional: Global error handling for unhandled issues
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err);
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
});
