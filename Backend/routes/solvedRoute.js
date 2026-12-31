import express from 'express';
import { getSolvedProblems, toggleSolved , getStreak} from '../controllers/solvedController.js';
import{ verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getSolvedProblems);
router.post('/toggle', verifyToken, toggleSolved);
router.get('/streak', verifyToken, getStreak);

export default router;