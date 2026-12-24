import express from "express";

import {
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../controllers/paymentController.js";

import { protectUser } from "../middleware/authMiddleware.js";

const paymentRouter = express.Router();

paymentRouter.post("/create-order", protectUser, createRazorpayOrder);

paymentRouter.post("/verify", protectUser, verifyRazorpayPayment);

export default paymentRouter;