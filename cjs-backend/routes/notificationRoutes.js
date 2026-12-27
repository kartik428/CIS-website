
import express from "express";

import protectUser from "../middleware/userAuth.js";

import {
  getMyNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
} from "../controllers/notificationController.js";

const router = express.Router();

// All notification routes require customer authentication
router.use(protectUser);

// Get customer notifications
router.get("/", getMyNotifications);

// Get unread notification count
router.get("/unread-count", getUnreadNotificationCount);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read
router.patch("/:id/read", markNotificationAsRead);

// Clear all notifications
router.delete("/clear-all", clearAllNotifications);

// Delete one notification
router.delete("/:id", deleteNotification);

export default router;
