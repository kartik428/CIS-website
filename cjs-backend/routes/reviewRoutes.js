
import express from "express";

import {
  createReview,
  getMyReviews,
  getApprovedReviews,
} from "../controllers/reviewController.js";

import { protectUser } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getApprovedReviews);

// Protected customer routes
router.post("/", protectUser, createReview);

// router.get("/my-reviews", protectUser, getMyReviews);

export default router;
