
import express from "express";
import {
  loginAdmin,
  changeAdminPassword,
  changeAdminEmail,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";

import {
  getAllAdmins,
  getAllUsers,
} from "../controllers/adminUsersController.js";

import { adminLoginLimiter } from "../middleware/rateLimiter.js";
import { getPaymentHistory } from "../controllers/adminPaymentController.js";

import {
  getAllReviews,
  updateReviewStatus,
  deleteReview,
} from "../controllers/adminReviewController.js";

import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = express.Router();

// Admin Authentication
router.post("/login", adminLoginLimiter, loginAdmin);

// Admin Account
router.patch("/change-password", protect, changeAdminPassword);
router.patch("/change-email", protect, changeAdminEmail);

// Finance
router.get(
  "/payments",
  protect,
  permissionMiddleware("finance.view"),
  getPaymentHistory
);

// Review Management
router.get(
  "/reviews",
  protect,
  permissionMiddleware("reviews.view"),
  getAllReviews
);

router.patch(
  "/reviews/:id/status",
  protect,
  permissionMiddleware("reviews.update"),
  updateReviewStatus
);

router.delete(
  "/reviews/:id",
  protect,
  permissionMiddleware("reviews.delete"),
  deleteReview
);

// Protected Profile
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Admin profile fetched successfully",
    admin: req.admin,
  });
});

// Users and Admins
router.get("/users", protect, getAllUsers);
router.get("/admins", protect, getAllAdmins);

export default router;
