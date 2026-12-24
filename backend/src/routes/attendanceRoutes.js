const express = require("express");
const {
  getMyQRPass,
  scanQRPass,
  getAttendanceHistory,
} = require("../controllers/attendanceController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate);

// Student pass
router.get("/my-pass", authorizeRoles("student", "admin"), getMyQRPass);

// Driver / Admin scanning & logs
router.post(
  "/scan",
  authorizeRoles("driver", "admin", "dispatcher"),
  scanQRPass,
);
router.get(
  "/history",
  authorizeRoles("driver", "admin", "dispatcher"),
  getAttendanceHistory,
);

module.exports = router;
