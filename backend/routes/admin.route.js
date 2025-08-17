import express from "express";
import {
  approveAgent,
  getAllApartments,
  getAllBookedUsers,
  getAllAgents,
  disqualifyAgent,
  deleteAgent,
  getAvailableApartments,
  getUnavailableApartments,
  signupAdmin,
  signinAdmin,
  getAdminProfile,
  getAllMessages,
  getAllReports,
  updateMessageStatus,
  updateReportStatus,
  getAgentProperties,
  withdrawBalance,
  getAdminBalance
} from "../controllers/admin.controller.js";
import { verifyToken } from "../utils/verifyUser.js";
import { verifyAdmin } from "../utils/authorization.middleware.js";

import { getBanks, verifyBankAccount } from '../controllers/adminController.js';

const router = express.Router();

// Public routes (no authentication required)
router.post("/signup-admin", signupAdmin);
router.post("/signin-admin", signinAdmin);

// Protected admin routes (require authentication and admin role)
router.get("/profile", verifyToken, verifyAdmin, getAdminProfile);
router.get("/balance", verifyToken, verifyAdmin, getAdminBalance);
router.post("/withdraw", verifyToken, verifyAdmin, withdrawBalance);

// Admin management routes
router.post("/approve-agent", verifyToken, verifyAdmin, approveAgent);
router.get("/agents", verifyToken, verifyAdmin, getAllAgents);
router.get("/apartments", verifyToken, verifyAdmin, getAllApartments);
router.get("/booked-users", verifyToken, verifyAdmin, getAllBookedUsers);
router.post("/disqualify-agent", verifyToken, verifyAdmin, disqualifyAgent);
router.delete("/delete-agent", verifyToken, verifyAdmin, deleteAgent);
router.get("/available-apartments", verifyToken, verifyAdmin, getAvailableApartments);
router.get("/unavailable-apartments", verifyToken, verifyAdmin, getUnavailableApartments);
router.get("/messages", verifyToken, verifyAdmin, getAllMessages);
router.get("/reports", verifyToken, verifyAdmin, getAllReports);
router.put("/message/:messageId", verifyToken, verifyAdmin, updateMessageStatus);
router.put("/report/:reportId", verifyToken, verifyAdmin, updateReportStatus);
router.get("/agent-properties/:agentId", verifyToken, verifyAdmin, getAgentProperties);
router.get('/banks', verifyToken, verifyAdmin, getBanks);

// Verify bank account
router.post('/verify-account', verifyToken, verifyAdmin, verifyBankAccount);

export default router;
