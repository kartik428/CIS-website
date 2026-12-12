import express from "express";

import {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBookingStatus,
  getMyBookings
} from "../controllers/bookingController.js";

import protect from "../middleware/authMiddleware.js";
import protectUser from "../middleware/userAuth.js";

const router = express.Router();

// Customer routes
router.post("/", protectUser, createBooking);
router.get("/my-bookings", protectUser, getMyBookings);

// Admin routes
router.get("/", protect, getAllBookings);
router.get("/:id", protect, getBookingById);
router.patch("/:id/status", protect, updateBookingStatus);

export default router;