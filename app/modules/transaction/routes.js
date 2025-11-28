import express from "express";
import auth from "../../middleWare/authWare.js";
import { getUserTransactions, saveTransaction } from "./controller.js";
const router = express.Router();

// Define your transaction routes here
router.get("/transactions", auth,getUserTransactions);

router.post("/paymentStatus",auth, saveTransaction);

export default router;
