import express from 'express';
import auth from '../../middleWare/authWare.js';
import { addAccountActivation ,checkUserActivation , otherUserActivationByWallet} from './controller.js';
const router = express.Router();

router.post('/accountActivation', auth, addAccountActivation);
router.get('/checkUserActivation/:id', auth, checkUserActivation);
router.post('/otherUserActivation', auth, otherUserActivationByWallet);

export default router;
