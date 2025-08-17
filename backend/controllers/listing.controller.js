import Listing from "../models/listing.model.js"
import { errorHandler } from "../utils/error.js"; // Import the error handler

// Get featured listings (public endpoint)
export const getFeaturedListings = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 6; // Default to 6 if not specified
    
    // Fetch featured listings
    const featuredListings = await Listing.find({
      availabilityStatus: "Available" // Only show available properties
    })
    .sort({ createdAt: -1 }) // Get the newest listings first
    .limit(limit)
    .populate('userRef', 'username email'); // Include basic agent info

    if (!featuredListings.length) {
      return res.status(200).json([]); // Return empty array instead of error
    }

    res.status(200).json(featuredListings);
  } catch (error) {
    next(errorHandler(500, "Error fetching featured listings"));
  }
};

// Get all apartments (with filters)
export const getAllApartments = async (req, res, next) => {
  try {
    // Fetch all listings from the database
    const apartments = await Listing.find();

    // Check if apartments are available
    if (apartments.length === 0) {
      return next(errorHandler(404, "No apartments found"));
    }

    // Return the apartments data
    res.status(200).json(apartments);
  } catch (error) {
    next(error);
  }
};
export const createListing = async (req, res, next) => {
  try {
    // Destructure fields from the request body
    const {
      name,
      description,
      address,
      images,
      regularPrice,
      category,
      availabilityStatus,
      userRef,
      parking,       // Add parking field
      bedrooms,      // Add bedrooms field
      bathrooms,     // Add bathrooms field
    } = req.body;

    // Validation: Check if all required fields are present
    if (!name || !description || !address || !images || !regularPrice || !category || !userRef || bedrooms === undefined || bathrooms === undefined || parking === undefined) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Default availabilityStatus if not provided
    const status = availabilityStatus || "Available"; // Default to "Available" if not provided

    // Create a new listing
    const newListing = new Listing({
      name,
      description,
      address,
      images,
      regularPrice,
      category,
      availabilityStatus: status,
      userRef,  // The user who is creating this listing
      parking,   // Add parking field to the listing
      bedrooms,  // Add bedrooms field to the listing
      bathrooms, // Add bathrooms field to the listing
    });

    // Save the new listing to the database
    await newListing.save();

    // Return the newly created listing
    res.status(201).json(newListing);
  } catch (error) {
    next(error);
  }
};


export const getFilteredListings = async (req, res, next) => {
  try {
    // Get query parameters (filters) from the request
    const { location, minPrice, maxPrice, category } = req.query;

    console.log("Received filters:", { location, minPrice, maxPrice, category }); 
    // Build a filter object
    let filter = {};

    // Add the location filter if provided
    if (location) {
      filter.address = { $regex: location, $options: "i" }; // Case-insensitive search
    }

    // Add the price filter if provided
    if (minPrice || maxPrice) {
      filter.regularPrice = {};
      if (minPrice) filter.regularPrice.$gte = minPrice;
      if (maxPrice) filter.regularPrice.$lte = maxPrice;
    }

    // Add the category filter if provided
    if (category) {
      filter.category = { $regex: category, $options: "i" }; // Case-insensitive search
    }

    console.log("Generated filter:", filter);  // Log the filter object before querying the DB

    // Query the database for listings that match the filter
    const listings = await Listing.find(filter);

    console.log("Filtered listings:", listings);

    // Return the filtered listings
    res.status(200).json(listings);
  } catch (error) {
    console.error(error);
    next(error); // Handle any errors
  }
};

//for agent delete listing
export const deleteListing = async (req, res, next) => {
  try {
    // Find the listing by its ID
    const listing = await Listing.findById(req.params.id);

    // If the listing doesn't exist
    if (!listing) {
      return next(errorHandler(404, "Listing not found"));
    }

    console.log("Logged-in user role:", req.user.role);
    console.log("Listing created by user:", listing.userRef.toString());
    console.log("Current user ID:", req.user.id);

    // Allow admin to delete any listing
    if (req.user.role === "admin") {
      await Listing.findByIdAndDelete(req.params.id);  // Use `findByIdAndDelete` instead of `remove`
      return res.status(200).json({ message: "Listing deleted successfully by admin" });
    }

    // If not admin, check if the logged-in user is the agent who created the listing
    if (listing.userRef.toString() !== req.user.id) {
      return next(errorHandler(403, "You are not authorized to delete this listing"));
    }

    // Agent can delete only their own listing
    await Listing.findByIdAndDelete(req.params.id);  // Use `findByIdAndDelete` instead of `remove`

    // Respond with a success message
    res.status(200).json({ message: "Listing deleted successfully by agent" });
  } catch (error) {
    console.error("Error in deleting listing:", error);
    next(error);
  }
};

// Get listing details (accessible by both users and agents)
export const getListing = async (req, res, next) => {
  try {
    // Find the listing and populate agent data
    const listing = await Listing.findById(req.params.id)
      .populate('userRef', 'username email phone'); // Only populate necessary agent fields

    if (!listing) {
      return next(errorHandler(404, 'Listing not found'));
    }

    // Return the listing data
    res.status(200).json(listing);
  } catch (error) {
    next(error);
  }
};

// Update an existing listing
export const updateListing = async (req, res, next) => {
  try {
    console.log('Update request received:', {
      listingId: req.params.id,
      userId: req.user?.id,
      userRole: req.user?.role,
      body: req.body
    });

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      console.log('Listing not found:', req.params.id);
      return next(errorHandler(404, "Listing not found"));
    }

    console.log('Current listing owner:', listing.userRef.toString());
    console.log('Request user:', req.user?.id);

    // Check if the user is authorized (admin or the agent who created the listing)
    if (req.user?.role !== "admin" && listing.userRef.toString() !== req.user?.id) {
      console.log('Authorization failed:', {
        userRole: req.user?.role,
        listingOwner: listing.userRef.toString(),
        userId: req.user?.id
      });
      return next(errorHandler(403, "You are not authorized to update this listing"));
    }

    const updateFields = {
      name: req.body.name,
      description: req.body.description,
      address: req.body.address,
      images: req.body.images,
      regularPrice: req.body.regularPrice,
      category: req.body.category,
      availabilityStatus: req.body.availabilityStatus || listing.availabilityStatus,
      userRef: req.body.userRef,
      parking: req.body.parking,
      bedrooms: req.body.bedrooms,
      bathrooms: req.body.bathrooms,
      furnished: req.body.furnished
    };

    console.log('Updating with fields:', updateFields);

    // Validation: Check if all required fields are present
    const requiredFields = ['name', 'description', 'address', 'images', 'regularPrice', 'category', 'userRef', 'bedrooms', 'bathrooms', 'parking'];
    const missingFields = requiredFields.filter(field => updateFields[field] === undefined);

    if (missingFields.length > 0) {
      console.log('Missing required fields:', missingFields);
      return res.status(400).json({ 
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    // Update the listing
    const updatedListing = await Listing.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    );

    console.log('Update successful:', updatedListing);
    res.status(200).json(updatedListing);
  } catch (error) {
    console.error('Update error:', error);
    next(error);
  }
};

