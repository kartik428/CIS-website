
import express from "express";

import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";

import protect from "../middleware/authMiddleware.js";
import cacheMiddleware from "../middleware/cacheMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", cacheMiddleware(300, "products"), getProducts);
router.get("/:id", cacheMiddleware(300, "product"), getProductById);

// Protected admin routes
router.post("/", protect, createProduct);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

export default router;
