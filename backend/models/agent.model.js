import mongoose from "mongoose";

// Agent Model
const agentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true , unique: true},
    email: { type: String, required: true },
    password: { type: String, required: true },
    agentId: { type: String, required: true, unique: true },
    status: { type: String, enum: ["approved", "pending", "rejected", "disqualified"], default: "pending" },
    agentCertificate: { type: String, required: true },
    balance: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 }, // Add this field if it's needed
    totalListedApartments: { type: Number, default: 0 }, // Add if needed
    apartmentsBooked: { type: Number, default: 0 }, // Add if needed
  },
  { timestamps: true }
);

const Agent = mongoose.model("Agent", agentSchema);
export default Agent;
