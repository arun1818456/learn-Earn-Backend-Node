import express from 'express';
import { sendOtp, verifyOtp } from '../controllers/verificationController.js';
const router = express.Router();

router.post('/phone', sendOtp);
router.post('/verify-otp', verifyOtp);

export default router;