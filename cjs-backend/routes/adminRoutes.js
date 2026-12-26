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
import permissionMiddleware from "../middleware/permissionMiddleware.js";

const router = express.Router();

router.post("/login", adminLoginLimiter, loginAdmin);
router.patch("/change-password", protect, changeAdminPassword);
router.patch("/change-email", protect, changeAdminEmail);
router.get(
  "/payments",
  protect,
  permissionMiddleware("finance.view"),
  getPaymentHistory,
);

// Protected route for testing
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "Admin profile fetched successfully",
    admin: req.admin,
  });
});

// Fetch All Customers (Admin Only)
router.get("/users", protect, getAllUsers);

// Fetch All Admins (Admin Only)
router.get("/admins", protect, getAllAdmins);

export default router;
