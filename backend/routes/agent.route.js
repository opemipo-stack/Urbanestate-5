import express from "express";
import { verifyToken } from "../utils/verifyUser.js"; // Middleware to ensure only admins can access the routes
import {
  getAvailableApartmentsForAgent,
  getUnavailableApartmentsForAgent,
  getAgentProfile,
  deleteListing,
  toggleAvailability,
  updateBalance,
  withdraw,
  updateBalanceForTesting,
  getAgentById,
  getAgentOverview,
  getAgentTransactions,
  handleWithdrawal,
  getBanks,
  verifyBankAccount,
  confirmWithdrawal
} from "../controllers/agent.controller.js";

const router = express.Router();

// Route to view available apartments for an agent
router.get(
  "/available-apartments",
  verifyToken,
  getAvailableApartmentsForAgent
);

// Route to view unavailable apartments for an agent
router.get(
  "/unavailable-apartments",
  verifyToken,
  getUnavailableApartmentsForAgent
);
router.get("/profile", verifyToken, getAgentProfile);

router.delete("/delete/:listingId", verifyToken, deleteListing);

// Route for toggling availability of a listing
router.put("/toggle-availability/:listingId", verifyToken, toggleAvailability);

router.put("/update-balance/:agentId", verifyToken, updateBalance);

// Bank and withdrawal routes
router.get("/banks", verifyToken, getBanks);
router.post("/verify-account", verifyToken, verifyBankAccount);
router.post("/withdraw", verifyToken, handleWithdrawal);
router.post("/confirm-withdrawal", verifyToken, confirmWithdrawal);

// In agent.routes.js
router.put('/update-test-balance', updateBalanceForTesting);
// Update the route to use _id for querying the agent
router.get('/agent/:id', getAgentById); // Changing :agentId to :id

// Agent data routes
router.get("/:id", verifyToken, getAgentOverview);
router.get("/:id/transactions", verifyToken, getAgentTransactions);

export default router;
