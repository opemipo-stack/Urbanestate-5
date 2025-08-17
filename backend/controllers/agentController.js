import axios from 'axios';
require('dotenv').config();

// ... existing controller functions ...

// Get list of banks
exports.getBanks = async (req, res) => {
    try {
        const response = await axios.get(`${process.env.PAYSTACK_API_URL}/bank`, {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
            }
        });

        if (response.data.status) {
            res.json({
                success: true,
                banks: response.data.data
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Failed to fetch banks'
            });
        }
    } catch (error) {
        console.error('Error fetching banks:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Verify bank account
exports.verifyBankAccount = async (req, res) => {
    try {
        const { account_number, bank_code } = req.body;

        if (!account_number || !bank_code) {
            return res.status(400).json({
                success: false,
                message: 'Account number and bank code are required'
            });
        }

        const response = await axios.get(
            `${process.env.PAYSTACK_API_URL}/bank/resolve?account_number=${account_number}&bank_code=${bank_code}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
                }
            }
        );

        if (response.data.status) {
            res.json({
                success: true,
                account_name: response.data.data.account_name
            });
        } else {
            res.status(400).json({
                success: false,
                message: 'Could not verify account'
            });
        }
    } catch (error) {
        console.error('Account verification error:', error);
        res.status(error.response?.status || 500).json({
            success: false,
            message: error.response?.data?.message || 'Failed to verify account'
        });
    }
};

// Initiate withdrawal
exports.initiateWithdrawal = async (req, res) => {
    try {
        const { amount, bankCode, accountNumber, accountName } = req.body;
        const agentId = req.agent.id;

        // Add your withdrawal logic here
        // 1. Verify agent has sufficient balance
        // 2. Create transfer recipient
        // 3. Initiate transfer
        // 4. Update agent's balance
        // 5. Create transaction record

        res.json({
            success: true,
            message: 'Withdrawal initiated successfully'
        });
    } catch (error) {
        console.error('Withdrawal error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process withdrawal'
        });
    }
}; 