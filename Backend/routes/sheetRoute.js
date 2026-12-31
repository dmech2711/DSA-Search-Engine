import express from 'express';
import {getMySheets,createSheet,deleteSheet,addProblemToSheet,removeProblemFromSheet,generateSheet} from '../controllers/sheetController.js';
import{ verifyToken } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.get('/my-sheets', verifyToken, getMySheets);
router.post('/create', verifyToken, createSheet);
router.delete('/delete/:sid', verifyToken, deleteSheet);
router.post('/add-problem/:sid', verifyToken, addProblemToSheet);
router.delete('/remove-problem/:sid/:pid', verifyToken, removeProblemFromSheet);
router.post('/generate', verifyToken, generateSheet);

export default router;