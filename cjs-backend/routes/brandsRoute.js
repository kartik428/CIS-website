
import express from "express";

import {
  getBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand,
} from "../controllers/brandsController.js";

const router = express.Router();

// GET: All brands
router.get("/", getBrands);

// GET: Single brand
router.get("/:id", getBrandById);

// POST: Create brand
router.post("/", createBrand);

// PUT: Update brand
router.put("/:id", updateBrand);

// DELETE: Delete brand
router.delete("/:id", deleteBrand);

export default router;
