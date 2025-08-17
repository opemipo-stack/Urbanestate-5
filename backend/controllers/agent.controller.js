import Listing from "../models/listing.model.js";
import Agent from "../models/agent.model.js";
import axios from "axios";
import crypto from "crypto";
import dotenv from "dotenv";
import Booking from "../models/booking.model.js";
import Transaction from "../models/transaction.model.js";

dotenv.config();

export const getAvailableApartmentsForAgent = async (req, res, next) => {
  try {
    // Get the agent's ID from the JWT token (assuming it's decoded and stored in req.user)
    const agentId = req.user.id;

    // Fetch apartments that are created by this agent and are available
    const availableApartments = await Listing.find({
      userRef: agentId,
      availabilityStatus: "Available",
    });

    // Check if no available apartments are found
    if (availableApartments.length === 0) {
      return res.status(404).json({ message: "No available apartments found" });
    }

    // Send the available apartments data
    res.status(200).json({
      success: true,
      data: availableApartments,
    });
  } catch (error) {
    console.error("Error fetching available apartments for agent:", error);
    next(error); // Handle any errors
  }
};

// View Unavailable Apartments (Agent)
export const getUnavailableApartmentsForAgent = async (req, res, next) => {
  try {
    const agentId = req.user.id; // Get the agent's ID from the token

    // Fetch only apartments created by this agent (userRef matches agentId) that are unavailable
    const unavailableApartments = await Listing.find({
      userRef: agentId,
      availabilityStatus: "Unavailable",
    });

    if (unavailableApartments.length === 0) {
      return res
        .status(404)
        .json({ message: "No unavailable apartments found" });
    }

    res.status(200).json({
      success: true,
      data: unavailableApartments,
    });
  } catch (error) {
    console.error("Error fetching unavailable apartments for agent:", error);
    next(error); // Handle any errors
  }
};

export const getAgentProfile = async (req, res) => {
  try {
    // Get the agent ID from the verified token
    const agentId = req.user.id;

    // Find the agent by their ID
    const agent = await Agent.findById(agentId);

    if (!agent) {
      return res.status(404).json({ 
        success: false, 
        message: "Agent not found" 
      });
    }

    // Return the agent data
    res.status(200).json({ 
      success: true, 
      agent: {
        _id: agent._id,
        username: agent.username,
        email: agent.email,
        phone: agent.phone,
        location: agent.location,
        agentId: agent.agentId,
        status: agent.status,
        balance: agent.balance,
        totalEarnings: agent.totalEarnings,
        totalListedApartments: agent.totalListedApartments,
        apartmentsBooked: agent.apartmentsBooked,
        createdAt: agent.createdAt,
        updatedAt: agent.updatedAt
      }
    });
  } catch (error) {
    console.error("Error fetching agent data:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error fetching agent data" 
    });
  }
};

// Controller for deleting a listing
export const deleteListing = async (req, res, next) => {
  try {
    const { listingId } = req.params;

    // Check if the listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Check if the listing belongs to the logged-in agent
    if (listing.userRef.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this listing" });
    }

    // Delete the listing
    await listing.remove();

    res
      .status(200)
      .json({ success: true, message: "Listing deleted successfully" });
  } catch (error) {
    console.error("Error deleting listing:", error);
    next(error);
  }
};

// Controller to toggle availability of a listing
export const toggleAvailability = async (req, res, next) => {
  try {
    const { listingId } = req.params;

    // Find the listing
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Check if the logged-in agent is the owner of the listing
    if (listing.userRef.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to update this listing" });
    }

    // Check for active bookings
    const activeBooking = await Booking.findOne({
      listingId: listingId,
      status: "Completed",
      paymentStatus: "success",
      date: { $gte: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) } // Within last 3 days
    });

    // If trying to mark as unavailable and there's an active booking
    if (listing.availabilityStatus === "Available" && activeBooking) {
      return res.status(400).json({ 
        message: "Cannot mark as unavailable - this apartment has an active booking",
        activeUntil: new Date(activeBooking.date.getTime() + 3 * 24 * 60 * 60 * 1000)
      });
    }

    // Toggle the availability status
    listing.availabilityStatus = listing.availabilityStatus === "Available" ? "Unavailable" : "Available";

    // Save the updated listing
    await listing.save();

    res.status(200).json({
        success: true,
        message: "Listing availability updated",
        listing,
      });
  } catch (error) {
    console.error("Error updating availability:", error);
    next(error);
  }
};

// Function to add funds to the agent's balance
export const updateBalance = async (req, res) => {
  try {
    const { amount } = req.body; // Expecting amount in the request body (positive value)

    // Validate if the amount is a valid number
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    const agentId = req.params.agentId; // Assuming agent ID is passed as a URL parameter

    // Find the agent by their unique ID
    const agent = await Agent.findOne({ agentId });

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    // Add the amount to the agent's current balance
    agent.balance += amount;

    // Save the updated agent data
    await agent.save();

    // Respond with the updated balance
    res
      .status(200)
      .json({
        message: "Balance updated successfully",
        balance: agent.balance,
      });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Something went wrong", error: error.message });
  }
};

// Function to initiate withdrawal via Paystack

export const withdraw = async (req, res) => {
  try {
    console.log('Received withdraw request', req.body);
    const { amount } = req.body;
    const { agentId } = req; // Get agentId from the verified token

    // Check if agent exists
    const agent = await Agent.findOne({ agentId });

    if (!agent) {
      console.log('Agent not found');
      return res.status(404).json({ message: "Agent not found" });
    }
    console.log('Received withdraw request', req.body);


    if (amount > agent.balance) {
      console.log('Insufficient balance');
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Generate Paystack transaction reference
    const reference = crypto.randomBytes(6).toString('hex');
    console.log('Generated reference: ', reference);

    // Prepare Paystack withdrawal request
    const response = await axios.post('https://api.paystack.co/transfer', {
      source: "balance",
      amount: amount * 100, // Amount should be in kobo
      recipient: agent.paystackRecipientId, // Ensure this is set correctly
      reason: "Agent withdrawal",
    }, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, // Use the correct secret key
        "Content-Type": "application/json",
      }
    });

    console.log('Paystack response:', response.data);

    if (response.data.status === 'success') {
      // Save transaction details
      const transaction = {
        reference,
        amount,
        status: 'Pending',
        agentId,
      };

      console.log('Transaction initialized successfully, sending response...');
      res.status(200).json({
        message: "Withdrawal initiated",
        reference,
        email: agent.email, // Assuming you have email stored in the agent model
      });
    } else {
      console.log('Paystack transaction failed:', response.data);
      res.status(400).json({ message: response.data.message });
    }
  } catch (error) {
    console.error("Error with withdrawal:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


// In agent.controller.js
export const updateBalanceForTesting = async (req, res) => {
  try {
    const { agentId, balance } = req.body;
    const agent = await Agent.findOne({ agentId });

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    // Update the balance to a new value for testing purposes
    agent.balance = balance;
    await agent.save();

    res
      .status(200)
      .json({ message: "Agent balance updated", newBalance: agent.balance });
  } catch (error) {
    console.error("Error updating balance:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};





export const getAgentById = async (req, res) => {
  try {
    const { id } = req.params;  // This will correctly extract 'id' from the URL parameter


    // Query the database using findById
    const agent = await Agent.findById(id);  // Using _id to find the agent

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    // If agent is found, return the data
    res.status(200).json({
      balance: agent.balance,
      totalEarnings: agent.totalEarnings,
      currentBalance: agent.balance,
      totalListedApartments: agent.totalListedApartments,
      apartmentsBooked: agent.apartmentsBooked,
      agentId: agent.agentId,  // Return the agentId if needed
    });
  } catch (error) {
    console.error('Error fetching agent data:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get agent overview data
export const getAgentOverview = async (req, res) => {
  try {
    const { id } = req.params;
    const agent = await Agent.findOne({ agentId: id });

    if (!agent) {
      return res.status(404).json({ success: false, message: "Agent not found" });
    }

    // Get total listed apartments
    const totalListedApartments = await Listing.countDocuments({ userRef: agent._id });

    res.status(200).json({
      success: true,
      balance: agent.balance || 0,
      totalEarnings: agent.totalEarnings || 0,
      currentBalance: agent.balance || 0,
      totalListedApartments,
      apartmentsBooked: agent.apartmentsBooked || 0,
      agentId: agent.agentId,
    });
  } catch (error) {
    console.error("Error in getAgentOverview:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Get agent transactions
export const getAgentTransactions = async (req, res) => {
  try {
    const { id } = req.params;
    const agent = await Agent.findOne({ agentId: id });

    if (!agent) {
      return res.status(404).json({ success: false, message: "Agent not found" });
    }

    // Fetch all transactions for this agent
    const transactions = await Transaction.find({ agentId: agent._id })
      .sort({ createdAt: -1 }); // Sort by most recent first

    res.status(200).json({
      success: true,
      transactions,
    });
  } catch (error) {
    console.error("Error in getAgentTransactions:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
// Handle agent withdrawal
export const handleWithdrawal = async (req, res) => {
  try {
    const { agentId, amount } = req.body;
    const agent = await Agent.findOne({ agentId });

    if (!agent) {
      return res.status(404).json({ success: false, message: "Agent not found" });
    }

    if (agent.balance < amount) {
      return res.status(400).json({ success: false, message: "Insufficient balance" });
    }

    // Generate a unique reference for this transaction
    const reference = crypto.randomBytes(8).toString('hex');

    res.status(200).json({
      success: true,
      email: agent.email,
      reference,
      message: "Withdrawal initiated"
    });

  } catch (error) {
    console.error("Error in handleWithdrawal:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Confirm withdrawal after successful Paystack transaction
export const confirmWithdrawal = async (req, res) => {
  try {
    const { reference, agentId, amount } = req.body;
    const agent = await Agent.findOne({ agentId });

    if (!agent) {
      return res.status(404).json({ success: false, message: "Agent not found" });
    }

    // Verify the transaction with Paystack
    const verifyResponse = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
        }
      }
    );

    if (verifyResponse.data.data.status === 'success') {
      // Update agent's balance
      agent.balance -= amount;
      await agent.save();

      // Create a transaction record
      const transaction = new Transaction({
        agentId: agent._id,
        amount,
        type: 'withdrawal',
        reference,
        status: 'completed'
      });
      await transaction.save();

      res.status(200).json({
        success: true,
        message: "Withdrawal confirmed",
        newBalance: agent.balance
      });
    } else {
      res.status(400).json({
        success: false,
        message: "Transaction verification failed"
      });
    }

  } catch (error) {
    console.error("Error in confirmWithdrawal:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Get list of banks
export const getBanks = async (req, res) => {
    try {
        console.log('Fetching banks from Paystack...');
        const response = await axios.get('https://api.paystack.co/bank', {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
            }
        });

        console.log('Paystack banks response status:', response.data.status);

        if (response.data.status) {
            res.json({
                success: true,
                banks: response.data.data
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

// Verify bank account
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

        const verifyUrl = 'https://api.paystack.co/bank/resolve';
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
