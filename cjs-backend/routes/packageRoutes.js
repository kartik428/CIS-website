import express from "express";

import {
  createPackage,
  getPackages,
  getPackageById,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route
router.get("/", getPackages);
router.get("/:id", getPackageById);

// Protected admin routes
router.post("/", protect, createPackage);
router.put("/:id", protect, updatePackage);
router.delete("/:id", protect, deletePackage);

export default router;