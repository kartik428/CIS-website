
import express from "express";

import {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiryStatus
} from "../controllers/enquiryController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer submits an enquiry
router.post("/", createEnquiry);

// Admin manages enquiries
router.get("/", protect, getAllEnquiries);
router.get("/:id", protect, getEnquiryById);
router.patch("/:id/status", protect, updateEnquiryStatus);

export default router;
