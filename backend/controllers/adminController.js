import axios from 'axios';

// Get Nigerian banks from Paystack
export const getBanks = async (req, res) => {
  try {
    console.log('Fetching banks from Paystack...');
    const response = await axios.get(`${process.env.PAYSTACK_API_URL}/bank`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
      }
    });

    console.log('Paystack banks response status:', response.data.status);

    if (response.data.status) {
      // Filter to get only commercial banks and sort alphabetically
      const banks = response.data.data
        .filter(bank => bank.type === "nuban")
        .sort((a, b) => a.name.localeCompare(b.name))
        .map(bank => ({
          name: bank.name,
          code: bank.code
        }));

      console.log(`Sending ${banks.length} banks to client`);
      res.json({
        success: true,
        banks: banks
      });
    } else {
      console.log('Failed to fetch banks:', response.data);
      res.status(400).json({
        success: false,
        message: 'Failed to fetch banks'
      });
    }
  } catch (error) {
    console.error('Error fetching banks:', error.response?.data || error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
};

// Verify bank account details with Paystack
export const verifyBankAccount = async (req, res) => {
  try {
    const { account_number, bank_code } = req.body;
    console.log('Verifying account:', { account_number, bank_code });

    if (!process.env.PAYSTACK_SECRET_KEY) {
      console.error('Paystack secret key not found');
      return res.status(500).json({
        success: false,
        message: 'Server configuration error'
      });
    }

    if (!account_number || !bank_code) {
      return res.status(400).json({
        success: false,
        message: 'Account number and bank code are required'
      });
    }

    if (account_number.length !== 10) {
      return res.status(400).json({
        success: false,
        message: 'Account number must be 10 digits'
      });
    }

    const verifyUrl = `${process.env.PAYSTACK_API_URL}/bank/resolve`;
    console.log('Making Paystack API call to:', verifyUrl);

    const response = await axios({
      method: 'get',
      url: verifyUrl,
      params: {
        account_number,
        bank_code
      },
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json'
      },
      validateStatus: null // Allow any status code
    });

    console.log('Paystack verification response:', {
      status: response.status,
      data: response.data
    });

    if (response.data.status === true && response.data.data) {
      return res.json({
        success: true,
        account_name: response.data.data.account_name
      });
    } else {
      const errorMessage = response.data.message || 'Could not verify account';
      console.log('Verification failed:', errorMessage);
      return res.status(400).json({
        success: false,
        message: errorMessage
      });
    }
  } catch (error) {
    console.error('Verification error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });

    return res.status(error.response?.status || 500).json({
      success: false,
      message: error.response?.data?.message || 'Failed to verify account'
    });
  }
};