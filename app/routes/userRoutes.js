import express from 'express';
import auth from '../middleWare/authWare.js';
import { RegisterUser, loginUser, logoutUser, updateUser, googleLoginUser } from '../controllers/userController.js';

const router = express.Router();
router.post('/create', RegisterUser);
router.post('/login', loginUser);
router.put('/update', auth, updateUser);
router.post('/logout', auth, logoutUser);
router.post('/google', googleLoginUser);

export default router;