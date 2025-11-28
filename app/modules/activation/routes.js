import express from 'express';
import auth from '../../middleWare/authWare.js';
import { addAccountActivation } from './controller.js';
const router = express.Router();

router.post('/accountActivation', auth, addAccountActivation);

export default router;
