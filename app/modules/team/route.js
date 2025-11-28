import express from 'express';
import auth from '../../middleWare/authWare.js';

import { getTeamDetails } from './controller.js';

const router = express.Router();


router.get('/:id', auth, getTeamDetails);

export default router;
