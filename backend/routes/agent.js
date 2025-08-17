const express = require('express');
const router = express.Router();
const { authenticateAgent } = require('../middleware/auth');
const agentController = require('../controllers/agentController');

// ... existing routes ...

// Bank and withdrawal routes
router.get('/banks', authenticateAgent, agentController.getBanks);
router.post('/verify-account', authenticateAgent, agentController.verifyBankAccount);
router.post('/withdraw', authenticateAgent, agentController.initiateWithdrawal);

module.exports = router; 