
import express from "express";

import {
  createSubcategory,
  getSubcategories,
  getSubcategoryById,
  updateSubcategory,
  deleteSubcategory
} from "../controllers/subcategoryController.js";

import protect from "../middleware/authMiddleware.js";
import cacheMiddleware from "../middleware/cacheMiddleware.js";

const router = express.Router();

// Public routes
router.get("/",  cacheMiddleware(3600, "subcategories"), getSubcategories);
router.get("/:id",  cacheMiddleware(3600, "subcategory"), getSubcategoryById);

// Protected admin routes
router.post("/", protect, createSubcategory);
router.put("/:id", protect, updateSubcategory);
router.delete("/:id", protect, deleteSubcategory);

export default router;
