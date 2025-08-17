import express from "express";
import { signup,signin,signupAgent,signinAgent} from "../controllers/auth.controller.js";
import upload from "../utils/upload.js";
import { verifyToken } from "../utils/verifyUser.js"; // Import the verifyToken middleware

const router = express.Router();  // Initialize the router

router.post("/signup", signup);
router.post("/signin", signin); 

router.post("/signup-agent", signupAgent); 
router.post("/signin-agent", signinAgent); 


export default router;
