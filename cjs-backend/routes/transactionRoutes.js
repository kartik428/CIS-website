import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createTransaction,
  getBookingTransactions,
  getAllTransactions,
  getPaymentSummary,
} from "../controllers/transactionController.js";

const router = express.Router();

// Admin routes
router.post("/booking/:id", protect, createTransaction);

router.get("/booking/:id", protect, getBookingTransactions);

router.get("/booking/:id/summary", protect, getPaymentSummary);

router.get("/", protect, getAllTransactions);

export default router;