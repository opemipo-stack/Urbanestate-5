import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Agent",
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
  },
  amount: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['withdrawal', 'booking_payment', 'commission'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  reference: {
    type: String,
    required: true,
    unique: true,
  },
  paystackReference: {
    type: String,
    unique: true,
    sparse: true, // This allows null values without causing unique constraint violations
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
  paymentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Payment",
  },
  date: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction; 