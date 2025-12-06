import express from "express";
import auth from "../../middleWare/authWare.js";
import { getUserTransactions } from "./controller.js";
const router = express.Router();

// Define your transaction routes here
router.get("/transactions", auth,getUserTransactions);
export default router;
