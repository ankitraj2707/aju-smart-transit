const express = require("express");
const {
  getLatestLocations,
  getRoutesWithStops,
  getETA,
} = require("../controllers/trackingController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

// Accessible to all authenticated roles (admin, dispatcher, student, driver)
router.use(authenticate);

router.get("/latest-locations", getLatestLocations);
router.get("/routes", getRoutesWithStops);
router.get("/eta", getETA);

module.exports = router;
