import express from "express";

import {
  createPackage,
  getPackages,
  getPackageById,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

import protect from "../middleware/authMiddleware.js";
import cacheMiddleware from "../middleware/cacheMiddleware.js";

const router = express.Router();

// Public route
router.get("/", cacheMiddleware(600, "packages"), getPackages);
router.get("/:id", cacheMiddleware(600, "package"), getPackageById);

// Protected admin routes
router.post("/", protect, createPackage);
router.put("/:id", protect, updatePackage);
router.delete("/:id", protect, deletePackage);

export default router;
