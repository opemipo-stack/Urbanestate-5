import { errorHandler } from "./error.js";

export const verifyAdmin = (req, res, next) => {
  try {
    console.log("verifyAdmin middleware - req.admin:", req.admin);
    
    // Check if we have an admin token
    if (!req.admin || req.admin.role !== "admin") {
      console.log("Admin verification failed:", {
        hasAdmin: !!req.admin,
        role: req.admin?.role
      });
      return next(errorHandler(403, "Forbidden, only admins can access this route"));
    }

    // Set req.user from req.admin for compatibility
    req.user = req.admin;
    
    next();
  } catch (error) {
    console.error("Error in verifyAdmin middleware:", error);
    return next(errorHandler(500, "Internal server error in admin verification"));
  }
};
  