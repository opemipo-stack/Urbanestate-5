import express from "express";
import {
  getAllApartments,
  createListing,
  getFilteredListings,
  deleteListing,
  getListing,
  updateListing,
  getFeaturedListings
} from "../controllers/listing.controller.js";
import { verifyToken } from "../utils/verifyUser.js";

const router = express.Router();

// Public routes
router.get("/featured", getFeaturedListings);
router.get("/get/:id", getListing); // Keep this as a public route

// Protected routes
router.get("/get-all", verifyToken, getAllApartments);
router.post("/create", verifyToken, createListing);
router.post("/update/:id", verifyToken, updateListing);
router.get("/listings", verifyToken, getFilteredListings);
router.delete("/delete/:id", verifyToken, deleteListing);

export default router;
