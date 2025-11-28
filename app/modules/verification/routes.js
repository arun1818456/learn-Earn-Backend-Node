import express from 'express';
import auth from "../../middleWare/authWare.js";

import { sendOtp, verifyOtp ,submitVerification} from './controller.js';
const router = express.Router();

router.post('/phone',auth, sendOtp);
router.post('/otp',auth, verifyOtp);
router.post('/submit',auth, submitVerification);

export default router;