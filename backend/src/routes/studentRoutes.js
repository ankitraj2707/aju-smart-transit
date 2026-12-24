const express = require("express");
const {
  getMyTransport,
  getNotifications,
  getMyComplaints,
  createComplaint,
  triggerEmergencyAlert,
} = require("../controllers/studentController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, authorizeRoles("student"));

router.get("/my-transport", getMyTransport);
router.get("/notifications", getNotifications);
router.get("/complaints", getMyComplaints);
router.post("/complaints", createComplaint);
router.post("/emergency", triggerEmergencyAlert);

module.exports = router;
