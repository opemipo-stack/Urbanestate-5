import Paystack from "paystack";  // Import Paystack SDK
import Payment from "../models/payment.model.js";  // Payment model to store payment info
import Agent from "../models/agent.model.js";      // Assuming you have an Agent model
import User from "../models/user.model.js";        // Assuming you have a User model
import axios from "axios";
import Booking from "../models/booking.model.js";
import Admin from "../models/admin.model.js";
import Transaction from "../models/transaction.model.js";
import mongoose from "mongoose";
import Listing from "../models/listing.model.js";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY; // Initialize Paystack SDK with your secret key
const PAYSTACK_API_URL = process.env.PAYSTACK_API_URL;
const FRONTEND_URL = process.env.FRONTEND_URL;

// Process Payment: User pays the agent, and admin receives 10% of the payment
export const initializePayment = async (req, res) => {
  try {
    const { amount, userId, agentId, bookingId } = req.body;

    // Generate a unique reference
    const reference = `pay_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;

    // Create payment record
    const payment = await Payment.create({
        userId,
        agentId,
      bookingId,
        amount,
      reference,
        paymentStatus: 'pending',
      paymentIntentId: reference // Using same reference as paymentIntentId for now
    });

    // Initialize payment with Paystack
    const response = await axios.post(
      `${PAYSTACK_API_URL}/transaction/initialize`,
      {
        amount: amount * 100, // Paystack expects amount in kobo
        reference,
        email: req.body.email,
        callback_url: `${FRONTEND_URL}/payment/verify`
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.status(200).json({
      success: true,
      message: "Payment initialized successfully",
      data: {
        authorization_url: response.data.data.authorization_url,
        reference: reference
      }
    });

  } catch (error) {
    console.error("Error initializing payment:", error);
    res.status(500).json({
      success: false,
      message: "Error initializing payment",
      error: error.message
    });
  }
};

export const verifyPayment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { reference, status, tempTransactionRef } = req.body;
    console.log("Verifying payment with reference:", reference, "status:", status, "tempRef:", tempTransactionRef);

    // Find the payment by reference
    const payment = await Payment.findOne({ reference }).session(session);
    if (!payment) {
      console.log("Payment not found for reference:", reference);
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Update payment status
    payment.paymentStatus = status === "success" ? "completed" : "failed";
    await payment.save({ session });

    if (status === "success") {
      // Find booking by the temporary reference
      const booking = await Booking.findOne({ transactionRef: tempTransactionRef }).session(session);
      if (!booking) {
        console.log("Booking not found for temp reference:", tempTransactionRef);
        await session.abortTransaction();
        return res.status(404).json({
          success: false,
          message: "Booking not found",
        });
      }

      // Update booking with final reference and status
      booking.transactionRef = reference;
      booking.paymentStatus = "success";
      await booking.save({ session });

      // Update listing status
      const listing = await Listing.findById(booking.listingId).session(session);
      if (!listing) {
        console.log("Listing not found for ID:", booking.listingId);
        await session.abortTransaction();
        return res.status(404).json({
          success: false,
          message: "Listing not found",
        });
      }

      // Update listing availability status
      listing.availabilityStatus = "Unavailable";
      if (!listing.bookings.includes(booking.userId)) {
        listing.bookings.push(booking.userId);
      }
      await listing.save({ session });

      // Calculate shares
      const commission = payment.amount * 0.1;
      const agentShare = payment.amount * 0.9;

      // Find and update admin
      const admin = await Admin.findOne({}).session(session);
      if (admin) {
        admin.currentBalance = (admin.currentBalance || 0) + commission;
        await admin.save({ session });

        // Create admin transaction record with unique reference and paystackReference
        const adminTransactionRef = `comm_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
        await Transaction.create([{
          adminId: admin._id,
          type: "commission",
          amount: commission,
          description: `Commission from payment ${reference}`,
          status: "completed",
          paymentId: payment._id,
          reference: adminTransactionRef,
          paystackReference: `comm_${reference}`, // Unique commission reference
        }], { session });
      }

      // Update agent's balance
      const agent = await Agent.findById(payment.agentId).session(session);
      if (agent) {
        agent.currentBalance = (agent.currentBalance || 0) + agentShare;
        await agent.save({ session });

        // Create agent transaction record with unique reference
        const agentTransactionRef = `agent_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
        await Transaction.create([{
          agentId: agent._id,
          type: "booking_payment",
          amount: agentShare,
          description: `Payment for booking ${payment.bookingId}`,
          status: "completed",
          paymentId: payment._id,
          reference: agentTransactionRef,
          paystackReference: reference, // Use the actual Paystack reference for agent payment
        }], { session });
      }
    }

    await session.commitTransaction();
    console.log("Transaction committed successfully");

    res.status(200).json({
      success: true,
      message: `Payment ${status === "success" ? "verified" : "failed"}`,
      payment,
      listing: status === "success" ? { availabilityStatus: "Unavailable" } : null,
    });
    } catch (error) {
    console.error("Error in verifyPayment:", error);
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: "Error verifying payment",
      error: error.message,
    });
  } finally {
    session.endSession();
    }
  };