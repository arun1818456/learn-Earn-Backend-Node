import express from 'express';
import auth from '../middleWare/authWare.js';

import { getTeamDetails } from '../controllers/teamController.js';

const router = express.Router();


router.get('/:id', auth, getTeamDetails);
// router.put('/:id', auth, updateTeam);

export default router;
