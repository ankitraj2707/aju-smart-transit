const express = require("express");
const {
  getOverviewStats,
  getBuses,
  createBus,
  updateBus,
  getRoutes,
  createRoute,
  getStops,
  createStop,
} = require("../controllers/adminController");
const {
  listDrivers,
  createDriver,
  assignDriverResources,
} = require("../controllers/adminDriverController");
const {
  listComplaints,
  updateComplaint,
  listEmergencyAlerts,
  resolveEmergencyAlert,
} = require("../controllers/adminSafetyController");
const {
  authenticate,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all admin routes
router.use(authenticate, authorizeRoles("admin", "dispatcher"));

// Overview
router.get("/overview", getOverviewStats);

// Drivers Management (Create with mobile + password, list, assign bus & route)
router.get("/drivers", listDrivers);
router.post("/drivers", createDriver);
router.patch("/drivers/:id/assign", assignDriverResources);

// Buses
router.get("/buses", getBuses);
router.post("/buses", createBus);
router.patch("/buses/:id", updateBus);

// Routes
router.get("/routes", getRoutes);
router.post("/routes", createRoute);

// Stops
router.get("/stops", getStops);
router.post("/stops", createStop);

// Complaints
router.get("/complaints", listComplaints);
router.patch("/complaints/:id", updateComplaint);

// Emergency Alerts (SOS / Breakdown)
router.get("/emergency-alerts", listEmergencyAlerts);
router.patch("/emergency-alerts/:id/resolve", resolveEmergencyAlert);

module.exports = router;
