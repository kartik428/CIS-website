
import express from "express";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import protect from "../middleware/authMiddleware.js";
import cacheMiddleware from "../middleware/cacheMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", cacheMiddleware(3600, "categories"), getCategories);

router.get("/:id", cacheMiddleware(3600, "category"), getCategoryById);

// Protected admin routes
router.post("/", protect, createCategory);
router.put("/:id", protect, updateCategory);
router.delete("/:id", protect, deleteCategory);

export default router;
