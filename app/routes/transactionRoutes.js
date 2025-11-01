import express from "express";
import auth from "../middleWare/authWare.js";
import { saveTransaction, getUserTransactions } from "../controllers/transactionController.js";

const router = express.Router();

// Define your transaction routes here
router.get("/transactions", auth,getUserTransactions);

router.post("/paymentStatus",auth, saveTransaction);

export default router;
