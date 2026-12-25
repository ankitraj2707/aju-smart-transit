const express = require("express");
const {
  getEmergencyAlerts,
  resolveEmergencyAlert,
  getNotifications,
  createNotification,
} = require("../controllers/alertsController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

// Notifications (readable by all, created by admin/dispatcher)
router.get("/notifications", getNotifications);
router.post(
  "/notifications",
  authorizeRoles("admin", "dispatcher"),
  createNotification,
);

// Emergency SOS Alerts (admin/dispatcher)
router.get(
  "/emergency",
  authorizeRoles("admin", "dispatcher"),
  getEmergencyAlerts,
);
router.patch(
  "/emergency/:id/resolve",
  authorizeRoles("admin", "dispatcher"),
  resolveEmergencyAlert,
);

module.exports = router;
