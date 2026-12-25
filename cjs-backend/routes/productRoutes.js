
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
import checkPermission from "../middleware/permissionMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", cacheMiddleware(300, "products"), getProducts);
router.get("/:id", cacheMiddleware(300, "product"), getProductById);

// Protected admin routes
router.post(
  "/",
  protect,
  checkPermission("products.create"),
  createProduct
);

router.put(
  "/:id",
  protect,
  checkPermission("products.update"),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  checkPermission("products.delete"),
  deleteProduct
);

export default router;
