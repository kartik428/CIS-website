
import express from "express";

import {
  getFinanceOverview,
  getMonthlyFinanceAnalytics,
  getPaymentMethodBreakdown,
} from "../controllers/financeController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin finance dashboard
router.get("/overview", protect, getFinanceOverview);
router.get("/monthly-analytics", protect, getMonthlyFinanceAnalytics);
router.get("/payment-methods", protect, getPaymentMethodBreakdown);

export default router;
