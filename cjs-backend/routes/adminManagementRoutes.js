
import express from "express";
import {
  createAdmin,
  getAllAdmins,
  updateAdmin,
  deactivateAdmin,
} from "../controllers/adminManagementController.js";

import protect from "../middleware/authMiddleware.js";
import { adminApiLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

// All routes require admin authentication
router.use(protect);
router.use(adminApiLimiter);

// Employee management
router.post("/", createAdmin);
router.get("/", getAllAdmins);
router.put("/:id", updateAdmin);
router.delete("/:id", deactivateAdmin);

export default router;
