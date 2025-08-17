import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    currentBalance: { type: Number, default: 0 },
    totalCommission: { type: Number, default: 0 },
    role: { type: String, enum: ['admin'], default: 'admin' },
    permissions: { type: [String], enum: ["manage_users", "manage_agents", "view_reports"], default: ["manage_users"] }
  },
  { timestamps: true }
);

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
