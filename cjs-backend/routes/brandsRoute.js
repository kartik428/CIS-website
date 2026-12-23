import express from "express";

import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from "../controllers/brandsController.js";
import cacheMiddleware from "../middleware/cacheMiddleware.js";

const router = express.Router();

// GET: All brands
router.get("/", cacheMiddleware(1800, "brands"), getBrands);

// GET: Single brand
router.get("/:id", cacheMiddleware(1800, "brand"), getBrandById);

// POST: Create brand
router.post("/", createBrand);

// PUT: Update brand
router.put("/:id", updateBrand);

// DELETE: Delete brand
router.delete("/:id", deleteBrand);

export default router;
