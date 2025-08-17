import User from "../models/user.model.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { errorHandler } from "../utils/error.js";
import Agent from "../models/agent.model.js"; // Assuming User model is where agents are stored
import Admin from "../models/admin.model.js"; // Admin model
import cloudinary from "cloudinary";  // Import Cloudinary if needed'
import multer from 'multer';
import dotenv from 'dotenv';
import upload from "../utils/upload.js";
import bcrypt from "bcryptjs"; 


dotenv.config();  // Load environment variables from .env file

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    // Check if the user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Hash the password
    const hashedPassword = bcryptjs.hashSync(password, 10);

    // Create a new user
    const newUser = new User({ username, email, password: hashedPassword });

    // Save the user
    await newUser.save();

    // Generate a JWT token
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.status(200).json({
      success: true,
      message: "User created successfully",
      token, // Send the token back to the user
    });
  } catch (error) {
    next(error);
  }
};



export const signin = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return next(errorHandler(404, "User not found"));
    }

    const isPasswordCorrect = bcrypt.compareSync(password, user.password);
    if (!isPasswordCorrect) {
      return next(errorHandler(401, "Invalid credentials"));
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Set cookie
    res
      .cookie("access_token", token, {
        httpOnly: true,
        sameSite: "Lax",
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000, // 1 day
      })
      .status(200)
      .json({
        message: "Login successful",
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        access_token: token // Send the token in the response
      });
  } catch (error) {
    next(error);
  }
};



export const signinAgent = async (req, res, next) => {
  const { email, password } = req.body;
  console.log('Attempting agent signin with email:', email);

  // Check if email and password are provided
  if (!email || !password) {
    console.log('Missing email or password');
    return res.status(400).json({
      success: false,
      message: "Please provide both email and password"
    });
  }

  try {
    // Find the agent by email
    const agent = await Agent.findOne({ email });
    console.log('Agent found:', agent ? 'Yes' : 'No');

    // Check if the agent exists
    if (!agent) {
      console.log('Agent not found with email:', email);
      return res.status(401).json({
        success: false,
        message: "No agent account found with this email"
      });
    }

    // Compare the password
    const validPassword = bcryptjs.compareSync(password, agent.password);
    console.log('Password valid:', validPassword);

    // If password is incorrect
    if (!validPassword) {
      console.log('Invalid password for agent:', email);
      return res.status(401).json({
        success: false,
        message: "Invalid password"
      });
    }

    // Check if the agent's status is "approved"
    console.log('Agent status:', agent.status);
    if (agent.status !== "approved") {
      console.log('Agent not approved:', email);
      return res.status(403).json({
        success: false,
        message: "Your account is pending approval. Please wait for admin approval."
      });
    }

    // Generate JWT token for agent
    const token = jwt.sign(
      { 
        id: agent._id,
        role: "Agent",
        email: agent.email,
        username: agent.username
      }, 
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Remove sensitive data before sending
    const { password: pass, ...agentData } = agent.toObject();

    console.log('Login successful for agent:', email);

    // Send the token and agent data
    res.status(200).json({
      success: true,
      message: "Login successful",
      agent: agentData,
      token
    });
  } catch (error) {
    console.error('Error in signinAgent:', error);
    next(error);
  }
};

export const signupAgent = async (req, res) => {
  try {
    const { username, email, password, agentCertificate } = req.body;  // Get data directly from the request

    if (!username || !email || !password || !agentCertificate) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    // Check if the email or username already exists in the Agent schema
    const existingAgent = await Agent.findOne({ $or: [{ email }, { username }] });
    if (existingAgent) {
      return res.status(400).json({ message: "Username or email already in use" });
    }

    // Hash the password before saving (you can add your own hash logic here)
    const hashedPassword = bcryptjs.hashSync(password, 10);

    // Create the agent directly without referencing User schema
    const newAgent = new Agent({
      username,
      email,
      password: hashedPassword,
      agentId: "AG" + Math.floor(Math.random() * 1000000), // Generate a random agent ID
      agentCertificate, // Add the certificate URL received from the frontend
      status: "pending",  // Set the initial status to "pending"
    });

    await newAgent.save();

    // Return success response
    res.status(201).json({
      success: true,
      message: "Agent signed up successfully",
      agent: newAgent,
    });
  } catch (error) {
    console.error("Error during agent signup:", error);
    res.status(500).json({ success: false, message: "Error during agent signup" });
  }
};





