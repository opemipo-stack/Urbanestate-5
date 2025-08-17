import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { verifyAdmin } from '../middleware/authorization.js';
import { getBanks, verifyBankAccount } from '../controllers/adminController.js';

const router = express.Router();

// Get banks list
router.get('/banks', verifyToken, verifyAdmin, getBanks);

// Verify bank account
router.post('/verify-account', verifyToken, verifyAdmin, verifyBankAccount);

export default router; 