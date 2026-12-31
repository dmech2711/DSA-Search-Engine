import express from 'express';
import { register, login ,deleteAccount} from '../controllers/userController.js';
import{ verifyToken } from '../middlewares/authMiddleware.js';
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.delete('/delete', verifyToken, deleteAccount);

export default router;