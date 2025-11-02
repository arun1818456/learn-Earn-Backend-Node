import express from 'express';
import auth from '../middleWare/authWare.js';
import { addAccountActivation } from '../controllers/accountActivationController.js';
const router = express.Router();

router.post('/accountActivation', auth, addAccountActivation);

export default router;
