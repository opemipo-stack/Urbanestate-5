import Agent from "../models/agent.model.js";
import Apartment from "../models/listing.model.js"; // Assuming you have a listing model for apartments
import User from "../models/user.model.js"; // Assuming you have a User model
import Listing from "../models/listing.model.js";
import bcryptjs from "bcryptjs";
import Admin from "../models/admin.model.js";
import jwt from "jsonwebtoken";
import Booking from "../models/booking.model.js";
import Message from "../models/message.model.js";
import Report from "../models/report.model.js";
import Transaction from "../models/transaction.model.js";
import Payment from "../models/payment.model.js";

// Function to approve agent
export const approveAgent = async (req, res) => {
  try {
    const { agentId, status } = req.body;

    // Find and update the agent by _id
    const updatedAgent = await Agent.findByIdAndUpdate(
      agentId,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedAgent) {
      return res.status(404).json({ 
        success: false,
        message: "Agent not found" 
      });
    }

    res.status(200).json({ 
      success: true,
      message: `Agent ${status} successfully`, 
      agent: updatedAgent
    });
  } catch (error) {
    console.error("Error in approveAgent function:", error);
    res.status(500).json({ 
      success: false,
      message: "Error while approving agent", 
      error: error.message 
    });
  }
};

export const getAgentWithUser = async (req, res, next) => {
  try {
    const { agentId } = req.params;  // Retrieve agentId from the request parameters

    // Find agent by agentId and populate the user field
    const agent = await Agent.findOne({ agentId }).populate("user");

    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    // Respond with agent and the associated user information
    res.status(200).json({
      success: true,
      agent,
      user: agent.user, // You can access full user data here
    });
  } catch (error) {
    console.error("Error fetching agent with user:", error);
    next(error);  // Pass the error to the error handler
  }
};

// 2. View All Available and Unavailable Apartments
export const getAllApartments = async (req, res, next) => {
  try {
    // Get availabilityStatus from query parameters
    const { availabilityStatus } = req.query;

    // Build the query filter
    let filter = {};

    // If availabilityStatus is provided, filter apartments by their availability
    if (availabilityStatus) {
      filter.availabilityStatus = availabilityStatus; // Only fetch apartments with the given availabilityStatus
    } else {
      // If no availabilityStatus is provided, return both available and unavailable apartments
      filter.availabilityStatus = { $in: ["Available", "Unavailable"] };
    }

    // Fetch apartments based on the filter and populate agent info
    const apartments = await Apartment.find(filter).populate('userRef', 'username email isVerified status');

    if (apartments.length === 0) {
      return res.status(404).json({ message: "No apartments found" });
    }

    // Return the apartments data
    res.status(200).json(apartments);
  } catch (error) {
    console.error(error);
    next(error); // Pass the error to the error handling middleware
  }
};

// Get all users who have booked apartments
export const getAllBookedUsers = async (req, res, next) => {
  try {
    // Find all bookings and populate both user and listing information
    const bookings = await Booking.find()
      .populate('userId', 'username email phone') // Populate user information
      .populate({
        path: 'listingId',
        select: 'name description price location images regularPrice discountPrice type',
        populate: {
          path: 'userRef',
          select: 'username email phone'
        }
      })
      .sort({ createdAt: -1 }); // Sort by latest bookings first

    if (!bookings || bookings.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: "No bookings found"
      });
    }

    // Transform the data to match the expected format, handling potential null values
    const formattedBookings = bookings.map(booking => {
      // Basic booking info
      const formattedBooking = {
        _id: booking._id,
        createdAt: booking.createdAt,
        amount: booking.amount,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
        transactionRef: booking.transactionRef
      };

      // Add user info if exists
      if (booking.userId) {
        formattedBooking.user = {
          _id: booking.userId._id,
          username: booking.userId.username,
          email: booking.userId.email,
          phone: booking.userId.phone
        };
      }

      // Add property info if exists
      if (booking.listingId) {
        formattedBooking.property = {
          _id: booking.listingId._id,
          name: booking.listingId.name,
          description: booking.listingId.description,
          price: booking.listingId.price,
          location: booking.listingId.location,
          images: booking.listingId.images,
          regularPrice: booking.listingId.regularPrice,
          discountPrice: booking.listingId.discountPrice,
          type: booking.listingId.type
        };

        // Add agent info if exists
        if (booking.listingId.userRef) {
          formattedBooking.property.agent = {
            _id: booking.listingId.userRef._id,
            username: booking.listingId.userRef.username,
            email: booking.listingId.userRef.email,
            phone: booking.listingId.userRef.phone
          };
        }
      }

      return formattedBooking;
    });

    res.status(200).json({
      success: true,
      data: formattedBookings
    });
  } catch (error) {
    console.error("Error fetching all booked users:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching bookings",
      error: error.message
    });
  }
};

// Function to fetch all agents' profiles
export const getAllAgents = async (req, res) => {
  try {
    // Fetch all agents
    const agents = await Agent.find({});

    // Check if no agents are found
    if (!agents || agents.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No agents found"
      });
    }

    // Respond with the list of agents
    res.status(200).json({
      success: true,
      data: agents
    });
  } catch (error) {
    console.error("Error fetching agents:", error);
    res.status(500).json({ 
      success: false,
      message: "Error while fetching agents",
      error: error.message 
    });
  }
};

export const disqualifyAgent = async (req, res) => {
  try {
    const { agentId } = req.body;

    // Find and update the agent by _id
    const updatedAgent = await Agent.findByIdAndUpdate(
      agentId,
      { status: "disqualified" },
      { new: true, runValidators: true }
    );

    if (!updatedAgent) {
      return res.status(404).json({ 
        success: false,
        message: "Agent not found" 
      });
    }

    res.status(200).json({ 
      success: true,
      message: "Agent disqualified successfully",
      agent: updatedAgent
    });
  } catch (error) {
    console.error("Error in disqualifyAgent function:", error);
    res.status(500).json({ 
      success: false,
      message: "Error while disqualifying agent", 
      error: error.message 
    });
  }
};

// View Available Apartments
export const getAvailableApartments = async (req, res, next) => {
  try {
    // Fetch all apartments where availabilityStatus is "Available"
    const availableApartments = await Listing.find({
      availabilityStatus: "Available",
    });

    if (availableApartments.length === 0) {
      return res.status(404).json({ message: "No available apartments found" });
    }

    // Return the available apartments
    res.status(200).json({
      success: true,
      data: availableApartments,
    });
  } catch (error) {
    console.error("Error fetching available apartments:", error);
    next(error); // Handle any errors
  }
};

// View Unavailable Apartments
export const getUnavailableApartments = async (req, res, next) => {
  try {
    // Fetch all apartments where availabilityStatus is "Unavailable"
    const unavailableApartments = await Listing.find({
      availabilityStatus: "Unavailable",
    });

    if (unavailableApartments.length === 0) {
      return res
        .status(404)
        .json({ message: "No unavailable apartments found" });
    }

    // Return the unavailable apartments
    res.status(200).json({
      success: true,
      data: unavailableApartments,
    });
  } catch (error) {
    console.error("Error fetching unavailable apartments:", error);
    next(error); // Handle any errors
  }
};

export const signupAdmin = async (req, res, next) => {
  const { username, email, password } = req.body;

  // Ensure that all required fields are provided
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Please provide all required fields" });
  }

  try {
    // Check if the email or username already exists in the User model
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: "Username or email already in use" });
    }

    // Hash the password before saving it
    const hashedPassword = bcryptjs.hashSync(password, 10);

    // Create a new User document
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
      role: "admin", // Set the role to 'admin'
    });

    await newUser.save();

    // Dynamically generate adminId (Ensure it's always a string and unique)
    const adminId = "ADM" + Math.floor(Math.random() * 1000000);  // Generate a unique adminId

    // Create the Admin document, including the dynamically generated adminId
    const newAdmin = new Admin({
      username,
      email,
      password: hashedPassword,
      adminId, // Assign the unique adminId here
      user: newUser._id, // Link Admin to the User document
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
      access_token: token, // Include JWT token in the response
    });
  } catch (error) {
    console.error("Error during admin signup:", error);
    next(error); // Pass the error to the error handler
  }
};

// Admin Signin Controller
export const signinAdmin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ 
        success: false,
        message: "Please provide email and password" 
      });
  }

  try {
    console.log("Attempting admin signin for:", email);
    
    // Find the admin by email
    const admin = await Admin.findOne({ email });
    if (!admin) {
      console.log("Admin not found for email:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    // Check if the password matches
    const validPassword = bcryptjs.compareSync(password, admin.password);
    if (!validPassword) {
      console.log("Invalid password for admin:", email);
      return res.status(400).json({ 
        success: false,
        message: "Invalid credentials" 
      });
    }

    // Generate a JWT token for the admin with the correct admin ID
    const token = jwt.sign(
      { 
        id: admin._id, 
        role: "admin",
        email: admin.email,
        username: admin.username
      },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    console.log("Admin login successful, token generated for:", email);

    // Send back the response with both token formats for compatibility
    const { password: pass, ...adminData } = admin.toObject();
    
    res.status(200).json({
      success: true,
      message: "Admin signed in successfully",
      admin: adminData,
      token: token,
      access_token: token // Include both formats for compatibility
    });
  } catch (error) {
    console.error("Error during admin signin:", error);
    res.status(500).json({ 
      success: false,
      message: "Error during admin signin",
      error: error.message 
    });
  }
};

// Get admin profile
export const getAdminProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findById(req.user.id).select('-password');
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Admin not found'
      });
    }

    res.status(200).json({
      success: true,
      admin
    });
  } catch (error) {
    next(error);
  }
};

// Function to delete an agent
export const deleteAgent = async (req, res) => {
  try {
    const { agentId } = req.body;

    const deletedAgent = await Agent.findByIdAndDelete(agentId);

    if (!deletedAgent) {
      return res.status(404).json({ 
        success: false,
        message: "Agent not found" 
      });
    }

    res.status(200).json({ 
      success: true,
      message: "Agent deleted successfully",
      agent: deletedAgent
    });
  } catch (error) {
    console.error("Error in deleteAgent function:", error);
    res.status(500).json({ 
      success: false,
      message: "Error while deleting agent", 
      error: error.message 
    });
  }
};

// Get all messages
export const getAllMessages = async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('sender', 'username email')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: messages
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching messages",
      error: error.message
    });
  }
};

// Get all reports
export const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('userId', 'username email')
      .populate('apartmentId')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      data: reports
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching reports",
      error: error.message
    });
  }
};

// Update message status
export const updateMessageStatus = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { status } = req.body;

    const message = await Message.findByIdAndUpdate(
      messageId,
      { status },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found"
      });
    }

    res.status(200).json({
      success: true,
      data: message
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error updating message status",
      error: error.message
    });
  }
};

// Update report status
export const updateReportStatus = async (req, res) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'resolved', 'dismissed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be one of: pending, resolved, dismissed"
      });
    }

    // Find and update the report
    const updatedReport = await Report.findByIdAndUpdate(
      reportId,
      { status },
      { new: true }
    )
    .populate('userId', 'username email')
    .populate('apartmentId');

    if (!updatedReport) {
      return res.status(404).json({
        success: false,
        message: "Report not found"
      });
    }

    res.status(200).json({
      success: true,
      message: `Report marked as ${status}`,
      data: updatedReport
    });
  } catch (error) {
    console.error("Error updating report status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating report status",
      error: error.message
    });
  }
};

// Function to get agent properties
export const getAgentProperties = async (req, res) => {
  try {
    const { agentId } = req.params;

    // Find all listings by this agent
    const properties = await Listing.find({ userRef: agentId });

    res.status(200).json({
      success: true,
      properties
    });
  } catch (error) {
    console.error("Error fetching agent properties:", error);
    res.status(500).json({
      success: false,
      message: "Error while fetching agent properties",
      error: error.message
    });
  }
};

// Admin Withdraw Balance
export const withdrawBalance = async (req, res) => {
  try {
    const { amount } = req.body;
    const adminId = req.admin.id;

    // Validate amount
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    // Get admin and check balance
    console.log('Admin ID from request:', req.admin?.id);
const admin = await Admin.findById(req.admin.id);
console.log('Admin found:', admin ? 'Yes' : 'No');
if (admin) {
  console.log('Admin current balance:', admin.currentBalance);
};
    
    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }

    if (admin.currentBalance < amount) {
      return res.status(400).json({ success: false, message: "Insufficient balance" });
    }

    // Update admin balance
    admin.currentBalance -= amount;
    await admin.save();

    // Create transaction record
    await Transaction.create({
      adminId,
      type: 'withdrawal',
      amount,
      description: 'Admin commission withdrawal',
      status: 'completed',
      date: new Date()
    });

    return res.status(200).json({
      success: true,
      message: "Withdrawal successful",
      newBalance: admin.currentBalance
    });
  } catch (error) {
    console.error("Error in withdrawBalance:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Get admin balance including all commission earnings
export const getAdminBalance = async (req, res) => {
  try {
    console.log("Getting admin balance for admin:", req.admin?.id);
    
    if (!req.admin || !req.admin.id) {
      return res.status(403).json({ 
        success: false, 
        message: "Admin authentication required" 
      });
    }

    // Find admin by the ID from the token
    const admin = await Admin.findById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ 
        success: false, 
        message: "Admin not found" 
      });
    }

    // Fetch all completed commission transactions for the admin
    const commissionTransactions = await Transaction.find({
      adminId: admin._id,
      type: "commission",
      status: "completed",
    }).sort({ date: -1 });

    // Calculate total commission
    const totalCommission = commissionTransactions.reduce((sum, tx) => sum + tx.amount, 0);
    console.log("Total commission calculated:", totalCommission);

    // Get the 5 most recent commission transactions
    const recentTransactions = commissionTransactions.slice(0, 5).map((t) => ({
      date: t.date,
      type: t.type,
      amount: t.amount,
      description: t.description,
      status: t.status,
    }));

    res.status(200).json({
      success: true,
      data: {
        totalCommission,
        currentBalance: admin.currentBalance || 0,
        recentTransactions,
      },
    });
  } catch (error) {
    console.error("Error getting admin balance:", error);
    res.status(500).json({ 
      success: false, 
      message: "Error getting admin balance",
      error: error.message 
    });
  }
};


