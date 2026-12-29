
import express from "express";

import {
  loginAdmin,
  changeAdminPassword,
  changeAdminEmail,
  updateMyProfile,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";

import {
  getAllAdmins,
  getAllUsers,
  deleteUser,
} from "../controllers/adminUsersController.js";

import { adminLoginLimiter } from "../middleware/rateLimiter.js";
import { getPaymentHistory } from "../controllers/adminPaymentController.js";

import {
  getAllReviews,
  updateReviewStatus,
  deleteReview,
} from "../controllers/adminReviewController.js";

import {
  applyForLeave,
  getMyLeaves,
  getMyLeaveBalance,
  getAllLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
} from "../controllers/leaveController.js";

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

// Leave Management

// Apply for leave
router.post(
  "/leaves",
  protect,
  permissionMiddleware("leaves.create"),
  applyForLeave
);

// View personal leave requests
router.get(
  "/leaves/my-leaves",
  protect,
  permissionMiddleware("leaves.view"),
  getMyLeaves
);

// View personal leave balance
router.get(
  "/leaves/my-balance",
  protect,
  permissionMiddleware("leaves.view"),
  getMyLeaveBalance
);

// View all employee leave requests
router.get(
  "/leaves",
  protect,
  permissionMiddleware("leaves.view_all"),
  getAllLeaves
);

// Approve leave
router.patch(
  "/leaves/:id/approve",
  protect,
  permissionMiddleware("leaves.approve"),
  approveLeave
);

// Reject leave
router.patch(
  "/leaves/:id/reject",
  protect,
  permissionMiddleware("leaves.reject"),
  rejectLeave
);

// Cancel own pending leave
router.patch(
  "/leaves/:id/cancel",
  protect,
  cancelLeave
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
router.patch("/profile", protect, updateMyProfile);

// Delete Customer User
router.delete(
  "/users/:id",
  protect,
  permissionMiddleware("users.delete"),
  deleteUser
);

export default router;
