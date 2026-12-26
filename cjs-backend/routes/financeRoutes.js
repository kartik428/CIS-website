
import express from "express";

import {
  getFinanceOverview,
  getMonthlyFinanceAnalytics,
  getPaymentMethodBreakdown,
} from "../controllers/financeController.js";

import {
  getPaymentHistory,
} from "../controllers/adminPaymentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Finance Dashboard
router.get("/overview", protect, getFinanceOverview);
router.get("/monthly-analytics", protect, getMonthlyFinanceAnalytics);
router.get("/payment-methods", protect, getPaymentMethodBreakdown);

// Payment History
router.get("/payments", protect, getPaymentHistory);

export default router;
