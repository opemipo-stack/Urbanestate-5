import express from 'express';
import { verifyPayment,getTransactionHistory } from '../controllers/transactionController.js';
import { verifyToken } from '../utils/verifyUser.js';

const router = express.Router();

router.post('/verify', verifyToken, verifyPayment);
router.get('/history', verifyToken, getTransactionHistory);

export default router; 