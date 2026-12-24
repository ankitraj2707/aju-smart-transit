const express = require("express");
const {
  getDriverAssignment,
  startTrip,
  endTrip,
  recordLocation,
  getTripHistory,
  reportBreakdown,
  triggerDriverSOS,
} = require("../controllers/driverController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, authorizeRoles("driver"));

router.get("/assignment", getDriverAssignment);
router.post("/trips/start", startTrip);
router.post("/trips/:id/end", endTrip);
router.post("/location", recordLocation);
router.get("/trips/history", getTripHistory);
router.post("/report-breakdown", reportBreakdown);
router.post("/emergency", triggerDriverSOS);

module.exports = router;
