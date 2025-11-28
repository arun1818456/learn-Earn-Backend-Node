import express from 'express';
import auth from '../../middleWare/authWare.js';
const router = express.Router();
import { getNotifications } from './controller.js';

router.get('/notifications', auth, getNotifications);

export default router;
