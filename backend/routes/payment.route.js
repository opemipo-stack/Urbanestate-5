import express from "express";
import { initializePayment, verifyPayment } from "../controllers/payment.controller.js";
import { verifyToken } from "../utils/verifyUser.js";

const router = express.Router();

router.post("/initialize", verifyToken, initializePayment);
router.post("/verify", verifyToken, verifyPayment);

export default router;
