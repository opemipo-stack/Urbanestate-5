import express from 'express';
import { verifyToken } from '../utils/verifyUser.js';
import {
  createBooking,
  getUserBookings,
  cancelBooking,
  checkoutBooking
} from '../controllers/booking.controller.js';

const router = express.Router();

// Create a new booking
router.post('/create', verifyToken, createBooking);

// Get user's bookings
router.get('/user-bookings', verifyToken, getUserBookings);

// Cancel a booking
router.post('/cancel/:bookingId', verifyToken, cancelBooking);

// Checkout a booking
router.post('/checkout/:bookingId', verifyToken, checkoutBooking);

export default router;