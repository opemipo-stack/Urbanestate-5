import jwt from "jsonwebtoken";
import { errorHandler } from "../utils/error.js";

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers["authorization"]?.split(" ")[1] || req.cookies.access_token;
    console.log("Token received:", token ? "Yes" : "No");

    if (!token) {
      console.log("No token found in request");
      return next(errorHandler(401, "No authentication token, access denied"));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
      if (err) {
        console.error("Token verification error:", err.message);
        return next(errorHandler(403, "Token verification failed"));
      }

      console.log("Decoded user:", {
        id: user.id,
        role: user.role,
        isAdmin: user.role === 'admin'
      });

      // Set req.user for all authenticated users
      req.user = user;

      // If the user is an admin, also set req.admin
      if (user.role === 'admin') {
        req.admin = user;
        console.log("Admin token verified successfully");
      } else {
        console.log("Non-admin token verified");
      }

      next();
    });
  } catch (error) {
    console.error("Error in verifyToken middleware:", error);
    return next(errorHandler(500, "Internal server error in token verification"));
  }
};
