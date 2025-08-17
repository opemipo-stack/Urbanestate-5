import User from "../models/user.model.js";
import { errorHandler } from "../utils/error.js";
import bycrypt from "bcryptjs";
import Report from "../models/report.model.js";
import Listing from "../models/listing.model.js";
import Booking from "../models/booking.model.js"; // Assuming you have a Booking model

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const { password, ...rest } = user._doc;

    res.status(200).json(rest);
  } catch (error) {
    next(error); // Handle any errors
  }
};

export const updateUser = async (req, res, next) => {
  if (req.user.id !== req.params.id) {
    return next(errorHandler(401, "You can only update your own profile"));
  }

  try {
    if (req.body.password) {
      req.body.password = bcrypt.hashSync(req.body.password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          username: req.body.username,
          email: req.body.email,
          password: req.body.password,
          avatar: req.body.avatar,
        },
      },
      { new: true }
    );

    const { password, ...rest } = updatedUser._doc;

    res.status(200).json(rest);
  } catch (error) {
    next(error);
  }
};

// Send Report About an Apartment
export const sendReport = async (req, res, next) => {
  try {
    const { apartmentId, reportType, description } = req.body;

    // Check if the apartment exists
    const apartment = await Listing.findById(apartmentId);

    if (!apartment) {
      return res.status(404).json({ message: "Apartment not found" });
    }

    // Create a new report
    const newReport = new Report({
      userId: req.user.id, // Use the user ID from the token
      apartmentId,
      reportType,
      description,
    });

    // Save the report to the database
    await newReport.save();
    console.log("Report Data:", newReport);
    console.log("Received Report Request:", req.body);
    console.log("User ID from Token:", req.user.id);

    // Return the report data in the response (not user data)
    res.status(201).json({
      message: "Report submitted successfully",
      report: newReport, // Send the created report in the response
    });
  } catch (error) {
    console.error(error);
    next(error); // Handle any errors
  }
};

// Function to handle apartment booking
export const bookApartment = async (req, res, next) => {
  try {
    const { apartmentId } = req.body; // Get the apartment ID from the request body
    const userId = req.user.id; // The user who is booking the apartment (from the JWT token)

    // Find the apartment by ID
    const apartment = await Listing.findById(apartmentId);

    if (!apartment) {
      return next(errorHandler(404, "Apartment not found"));
    }

    // Check if the apartment is already booked
    if (apartment.availabilityStatus === "Unavailable") {
      return next(errorHandler(400, "This apartment is unavailable"));
    }

    // Add the user to the list of bookings
    apartment.bookings.push(userId);

    // Mark the apartment as unavailable after booking
    apartment.availabilityStatus = "Unavailable";

    // Save the apartment with the updated booking info
    await apartment.save();

    // Return a success message
    res.status(200).json({
      success: true,
      message: "Apartment booked successfully",
      apartment: apartment,
    });
  } catch (error) {
    console.error("Error booking apartment:", error);
    next(error); // Handle any errors
  }
};

export const signinAdmin = async (req, res, next) => {
  const { email, password } = req.body;

  // Validate that email and password are provided
  if (!email || !password) {
    return next(errorHandler(400, "Please provide email and password"));
  }

  try {
    // Find the user by email (admin is just a user with an 'admin' role)
    const user = await User.findOne({ email });
    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Check if the user has the 'admin' role
    if (user.role !== "admin") {
      return next(
        errorHandler(403, "You are not authorized to sign in as an admin")
      );
    }

    // Compare the password with the stored hashed password
    const validPassword = bcryptjs.compareSync(password, user.password);
    if (!validPassword) {
      return next(errorHandler(401, "Wrong credentials"));
    }

    // Generate a JWT token with user ID and role (admin)
    const token = jwt.sign(
      { id: user._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Send the token and user data (excluding password)
    const { password: pass, ...rest } = user._doc;

    res
      .cookie("access_token", token, { httpOnly: true })
      .status(200)
      .json({
        ...rest,
        access_token: token, // Include JWT token in the response
      });
  } catch (error) {
    next(error);
  }
};

// Admin signup function

export const signupAdmin = async (req, res, next) => {
  console.log("Received Data:", req.body); // Log the received data

  const { username, email, password } = req.body;

  // Ensure that all required fields are provided
  if (!username || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields" });
  }

  try {
    // Check if the email or username already exists in the User model
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Username or email already in use" });
    }

    // Hash the password before saving it
    const hashedPassword = bcryptjs.hashSync(password, 10);

    // Create a new User document with role set to 'admin'
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: "admin", // Set the role to 'admin'
    });

    await newUser.save();

    // Generate the adminId here
    const newAdmin = new Admin({
      adminId: "ADM" + Math.floor(Math.random() * 1000000), // Dynamically generate adminId
      user: newUser._id, // Link the Admin to the User document
    });

    await newAdmin.save();

    // Generate a JWT token for the admin (includes user ID and role)
    const token = jwt.sign(
      { id: newUser._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const { password: pass, ...rest } = newUser._doc;

    res.status(201).json({
      ...rest,
      access_token: token,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id); // Use req.user.id after JWT verification

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    // Fetch total bookings by the user
    const totalBooked = await Listing.countDocuments({ bookedBy: req.user.id });

    // Calculate total amount spent by the user (from the Booking model)
    const totalSpent = await Booking.aggregate([
      { $match: { userId: req.user.id } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // Fetch transaction history (list of all bookings)
    const transactionHistory = await Booking.find({ userId: req.user.id });

    // Prepare data for the chart (transactions over time)
    const chartData = transactionHistory.map((transaction) => ({
      date: transaction.date,
      amount: transaction.amount,
    }));

    // Respond with the user stats
    res.status(200).json({
      success: true,
      totalBooked,
      totalSpent: totalSpent[0]?.total || 0, // Return total spent amount
      transactionHistory,
      chartData,
    });
  } catch (error) {
    console.error("Error fetching user stats:", error); // Log the error for debugging
    next(error); // Pass the error to the next middleware
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const bookings = await Booking.find({ userId })
      .populate({
        path: "listingId",
        model: "Listing",
        select:
          "name description address regularPrice images bedrooms bathrooms category availabilityStatus",
      })
      .sort({ createdAt: -1 });

    console.log("Raw bookings before formatting:", bookings);

    const formattedBookings = await Promise.all(
      bookings.map(async (booking) => {
        if (!booking.listingId) {
          console.warn("Booking with missing listingId:", booking._id);
          return {
            _id: booking._id,
            date: booking.date,
            paymentStatus: booking.paymentStatus,
            amount: booking.amount,
            listing: null, // Keep the booking, but mark listing as null
          };
        }

        const listingExists = await Listing.exists({ _id: booking.listingId._id });
        if (!listingExists) {
          console.warn("Listing not found for booking:", booking._id, "listingId:", booking.listingId._id);
          return {
            _id: booking._id,
            date: booking.date,
            paymentStatus: booking.paymentStatus,
            amount: booking.amount,
            listing: null,
          };
        }

        return {
          _id: booking._id,
          date: booking.date,
          paymentStatus: booking.paymentStatus,
          amount: booking.amount,
          listing: {
            _id: booking.listingId._id,
            name: booking.listingId.name,
            description: booking.listingId.description,
            address: booking.listingId.address,
            regularPrice: booking.listingId.regularPrice,
            images: booking.listingId.images,
            bedrooms: booking.listingId.bedrooms,
            bathrooms: booking.listingId.bathrooms,
            category: booking.listingId.category,
            availabilityStatus: "Unavailable",
          },
        };
      })
    ); // Removed the .filter() to keep all bookings

    console.log("Formatted bookings sent to frontend:", formattedBookings);

    res.status(200).json({
      success: true,
      bookings: formattedBookings,
    });
  } catch (error) {
    console.error("Error in getUserBookings - Stack Trace:", error.stack);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
    next(error);
  }
};

export const getPublicAvailableApartments = async (req, res, next) => {
  try {
    const { search, minPrice, maxPrice, bedrooms, bathrooms, category, furnished, parking, type, page = 1, limit = 9 } = req.query;

    let query = { availabilityStatus: "Available" };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }

    if (minPrice) query.regularPrice = { ...query.regularPrice, $gte: parseInt(minPrice) };
    if (maxPrice) query.regularPrice = { ...query.regularPrice, $lte: parseInt(maxPrice) };
    if (minPrice || maxPrice) query.regularPrice = { ...query.regularPrice, $gte: 0, $lte: Infinity };

    if (bedrooms) query.bedrooms = parseInt(bedrooms);
    if (bathrooms) query.bathrooms = parseInt(bathrooms);
    if (category) query.category = category;
    if (furnished) query.furnished = furnished === "true";
    if (parking) query.parking = parking === "true";
    if (type) query.type = type;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const totalApartments = await Listing.countDocuments(query);
    const apartments = await Listing.find(query)
      .select("name address regularPrice bedrooms bathrooms category description availabilityStatus images type furnished parking")
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      data: apartments,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalApartments / limitNum),
        totalItems: totalApartments,
      },
    });
  } catch (error) {
    console.error("Error fetching public apartments:", error);
    next(errorHandler(500, "Internal server error"));
  }
};