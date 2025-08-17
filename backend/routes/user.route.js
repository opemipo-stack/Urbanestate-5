import express from "express";
import {
  getUser,
  updateUser,
  sendReport,
  bookApartment,
  getUserStats,
  getUserBookings,
  getPublicAvailableApartments,
} from "../controllers/user.controller.js";
import { verifyToken } from "../utils/verifyUser.js"; // Import the middleware

const router = express.Router();

// Protected Route: Get user details (requires authentication)
router.get("/profile", verifyToken, getUser); // Apply the verifyToken middleware to protect this route
router.put("/update/:id", verifyToken, updateUser);
router.post("/send-report", verifyToken, sendReport);
router.post("/book-apartment", verifyToken, bookApartment); // user
router.get("/stats", verifyToken, getUserStats);
router.get("/bookings", verifyToken, getUserBookings);

router.get("/available-apartments", getPublicAvailableApartments);

export default router;
