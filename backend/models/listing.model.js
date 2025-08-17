import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    regularPrice: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: ["Studio", "Apartment", "Studio", "Duplex"],
    },
    bathrooms: {
      type: Number,
      required: true,
    },
    bedrooms: {
      type: Number,
      required: true,
    },
    furnished: {
      type: Boolean,
      default: false,
    },
    parking: {
      type: Boolean,
      required: true,
    },
    images: {
      type: Array,
      required: true,
    },
    availabilityStatus: {
      type: String,
      enum: ["Available", "Unavailable"],
      default: "Available",
    },
    userRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Agent", // Change this to reference the Agent model instead of User
      required: true, // Reference to the agent who created the listing
    },
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User", // Reference to the users who have booked
      },
    ],
    bookedApartments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Apartment", // Assuming you have an Apartment model
      },
    ], // Array to store booked apartments
  },
  { timestamps: true }
);

const Listing = mongoose.model("Listing", listingSchema);
export default Listing;
