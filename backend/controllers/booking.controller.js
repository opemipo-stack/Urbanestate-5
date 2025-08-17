import Booking from "../models/booking.model.js";
import User from "../models/user.model.js";
import { errorHandler } from "../utils/error.js";
import Listing from "../models/listing.model.js";
import Agent from "../models/agent.model.js";
import Transaction from "../models/transaction.model.js";
import Admin from "../models/admin.model.js";
import mongoose from "mongoose";


export const createBooking = async (req, res, next) => {
  // Start a MongoDB session for the transaction
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { 
      listingId, 
      amount, 
      transactionRef, 
      paymentStatus, 
      fullName,
      email,
      checkInDate,
      checkOutDate,
      adults,
      children,
      additionalInfo,
      date
    } = req.body;
    const userId = req.user.id;

    console.log('Creating booking with data:', {
      listingId,
      amount,
      transactionRef,
      paymentStatus,
      fullName,
      email,
      checkInDate,
      checkOutDate,
      adults,
      children,
      additionalInfo,
      userId,
      date
    });

    // Validate listingId and availability
    const listing = await Listing.findById(listingId).session(session);
    if (!listing) {
      console.log("Listing not found for ID:", listingId);
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    if (listing.availabilityStatus === "Unavailable") {
      console.log("Listing is unavailable:", listingId);
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "This listing is already booked and unavailable",
      });
    }

    // Create the booking
    const booking = await Booking.create([{
      listingId,
      userId,
      amount,
      transactionRef,
      paymentStatus,
      fullName,
      email,
      checkInDate,
      checkOutDate,
      adults,
      children,
      additionalInfo,
      agentId: listing.userRef,
      date: date || new Date() // Use provided date or current date as fallback
    }], { session });

    console.log('Booking created:', booking[0]);

    // Update listing status to Unavailable
    listing.availabilityStatus = "Unavailable";
    if (!listing.bookings.includes(userId)) {
      listing.bookings.push(userId);
    }
    await listing.save({ session });
    console.log('Listing status updated to Unavailable');

    // Update the agent's financial data if payment is successful
    if (paymentStatus === "success") {
      const agent = await Agent.findById(listing.userRef).session(session);
      if (!agent) {
        console.log("Agent not found for ID:", listing.userRef);
        await session.abortTransaction();
        return res.status(404).json({
          success: false,
          message: "Agent not found for this listing",
        });
      }

      console.log('Found agent:', agent);

      // Calculate admin commission (10%)
      const commission = amount * 0.1;
      const agentShare = amount * 0.9;
      console.log("Calculated shares - Commission:", commission, "Agent share:", agentShare);

      // Update agent's balance and total earnings
      const updatedAgent = await Agent.findByIdAndUpdate(
        agent._id,
        {
          $inc: {
            balance: agentShare,
            totalEarnings: agentShare,
            apartmentsBooked: 1
          }
        },
        { new: true, session }
      );

      if (!updatedAgent) {
        console.error('Failed to update agent data');
        await session.abortTransaction();
        throw new Error('Failed to update agent data');
      }

      console.log('Agent updated:', updatedAgent);

      // Create a transaction record for the agent payment
      const agentTransaction = await Transaction.create([{
        agentId: agent._id,
        amount: agentShare,
        type: "booking_payment",
        status: "completed",
        description: `Payment for booking ${booking[0]._id}`,
        reference: `AGENT_${booking[0]._id}_${Date.now()}`,
        paystackReference: booking[0].transactionRef,
        paymentId: booking[0]._id,
      date: new Date()
      }], { session });

      console.log('Agent transaction created:', agentTransaction[0]);

      // Find admin and update their balance
      const admin = await Admin.findOne().session(session);
      if (admin) {
        // Update admin balance
        const updatedAdmin = await Admin.findOneAndUpdate(
          { _id: admin._id },
          {
            $inc: { 
              currentBalance: commission,
              totalCommission: commission 
            }
          },
          { new: true, session }
        );

        if (!updatedAdmin) {
          console.error('Failed to update admin balance');
          await session.abortTransaction();
          throw new Error('Failed to update admin balance');
        }

        console.log('Admin balance updated:', {
          oldBalance: admin.currentBalance,
          newBalance: updatedAdmin.currentBalance,
          commission: commission
        });

        // Create transaction record for admin commission
        const adminTransaction = await Transaction.create([{
          adminId: admin._id,
          type: "commission",
          amount: commission,
          description: `Commission from booking ${booking[0]._id}`,
          reference: `ADMIN_${booking[0]._id}_${Date.now()}`,
          paystackReference: `COMM_${booking[0].transactionRef}`,
          status: "completed",
          paymentId: booking[0]._id,
          date: new Date()
        }], { session });

        console.log('Admin transaction created:', adminTransaction[0]);
      }
    }

    // Commit the transaction
    await session.commitTransaction();
    console.log("Transaction committed successfully");

    res.status(201).json({
      success: true,
      booking: booking[0],
      listing: {
        _id: listing._id,
        availabilityStatus: listing.availabilityStatus,
        bookings: listing.bookings
      }
    });
  } catch (error) {
    console.error("Error in createBooking:", error);
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: "Error creating booking",
      error: error.message,
    });
  } finally {
    session.endSession();
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
  
    // Find all active bookings for the user and populate listing details
    const bookings = await Booking.find({ 
      userId,
      status: { $ne: "Checked Out" } // Only get bookings that are not checked out
    })
      .populate({
        path: "listingId",
        select: "name address regularPrice images bedrooms bathrooms type description",
      })
      .sort({ date: -1 });

    // Format the response data
    const formattedBookings = bookings.map((booking) => ({
      _id: booking._id,
      date: booking.date,
      paymentStatus: booking.paymentStatus,
      amount: booking.amount,
      status: booking.status,
      fullName: booking.fullName,
      email: booking.email,
      checkInDate: booking.checkInDate,
      checkOutDate: booking.checkOutDate,
      adults: booking.adults,
      children: booking.children,
      additionalInfo: booking.additionalInfo,
      listing: booking.listingId ? {
        _id: booking.listingId._id,
        name: booking.listingId.name || "Property Unavailable",
        address: booking.listingId.address || "Address not available",
        regularPrice: booking.listingId.regularPrice || 0,
        images: booking.listingId.images || [],
        bedrooms: booking.listingId.bedrooms || 0,
        bathrooms: booking.listingId.bathrooms || 0,
        type: booking.listingId.type || "Unknown",
        description: booking.listingId.description || "No description available",
      } : null,
    }));

    // Calculate total spent
    const totalSpent = bookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);

    res.status(200).json({
      success: true,
      bookings: formattedBookings,
      stats: {
        totalBookings: bookings.length,
        totalSpent,
      },
    });
  } catch (error) {
    console.error("Error in getUserBookings:", error);
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Update booking status
    booking.status = "Cancelled";
    await booking.save();

    // Update listing availability
    const listing = await Listing.findById(booking.listingId);
    if (listing) {
      listing.availabilityStatus = "Available";
      listing.bookings = listing.bookings.filter(
        (id) => id.toString() !== userId.toString()
      );
      await listing.save();
    }

    // Update user's bookings
    const user = await User.findById(userId);
    user.bookings = user.bookings.filter(
      (id) => id.toString() !== bookingId.toString()
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    console.error("Error in cancelBooking:", error);
    res.status(500).json({
      success: false,
      message: "Error cancelling booking",
      error: error.message,
    });
  }
};

export const checkoutBooking = async (req, res, next) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    const booking = await Booking.findOne({ _id: bookingId, userId }).populate('listingId');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    // Only check for "Checked Out" status, allow "Active" bookings to be checked out
    if (booking.status === "Checked Out") {
      return res.status(400).json({
        success: false,
        message: "This booking has already been checked out",
      });
    }

    // Update booking status
    booking.status = "Checked Out";
    booking.checkoutDate = new Date();
    await booking.save();

    // Update listing availability
    const listing = await Listing.findById(booking.listingId);
    if (listing) {
      // Make the apartment available again
      listing.availabilityStatus = "Available";
      // Remove the user from the bookings array
      listing.bookings = listing.bookings.filter(
        (id) => id.toString() !== userId.toString()
      );
      await listing.save();

      console.log(`Apartment ${listing.name} is now available for booking`);
    }

    // Update user's bookings
    const user = await User.findById(userId);
    if (user) {
      user.bookings = user.bookings.filter(
        (id) => id.toString() !== bookingId.toString()
      );
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: "Checkout successful. The apartment is now available for new bookings.",
      listing: {
        id: listing._id,
        name: listing.name,
        availabilityStatus: listing.availabilityStatus
      }
    });
  } catch (error) {
    console.error("Error in checkoutBooking:", error);
    res.status(500).json({
      success: false,
      message: "Error processing checkout",
      error: error.message,
    });
  }
}; 