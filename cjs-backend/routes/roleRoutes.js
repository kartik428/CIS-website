import express from "express";
import {
  createRole,
  deleteRole,
  updateRoles,
  getRoles
} from "../controllers/roleController.js";
import protect from "../middleware/authMiddleware.js";
import { adminApiLimiter } from "../middleware/rateLimiter.js";
import checkPermission from "../middleware/permissionMiddleware.js";

const router = express.Router();

// All role routes require authentication and rate limiting
router.use(protect);
router.use(adminApiLimiter);

// Role permissions
router.get("/", checkPermission("roles.view"), getRoles);
router.post("/", checkPermission("roles.create"), createRole);
router.put("/:id", checkPermission("roles.update"), updateRoles);
router.delete("/:id", checkPermission("roles.delete"), deleteRole);

export default router;
