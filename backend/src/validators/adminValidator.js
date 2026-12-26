const Joi = require("joi");

const createBusSchema = Joi.object({
  bus_number: Joi.string().trim().min(2).max(20).required(),
  registration_number: Joi.string().trim().min(4).max(30).required(),
  model: Joi.string().trim().max(60).allow("", null).optional(),
  capacity: Joi.number().integer().min(10).max(100).required(),
  status: Joi.string()
    .valid("active", "inactive", "maintenance")
    .default("inactive"),
});

const updateBusSchema = Joi.object({
  bus_number: Joi.string().trim().min(2).max(20).optional(),
  registration_number: Joi.string().trim().min(4).max(30).optional(),
  model: Joi.string().trim().max(60).allow("", null).optional(),
  capacity: Joi.number().integer().min(10).max(100).optional(),
  status: Joi.string().valid("active", "inactive", "maintenance").optional(),
}).min(1);

const createRouteSchema = Joi.object({
  route_code: Joi.string().trim().min(2).max(20).required(),
  route_name: Joi.string().trim().min(3).max(120).required(),
  origin: Joi.string().trim().min(2).max(100).required(),
  destination: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .default("Arka Jain University Campus"),
  origin_lat: Joi.number().min(-90).max(90).allow(null).optional(),
  origin_lng: Joi.number().min(-180).max(180).allow(null).optional(),
  destination_lat: Joi.number().min(-90).max(90).allow(null).optional(),
  destination_lng: Joi.number().min(-180).max(180).allow(null).optional(),
  distance_km: Joi.number().positive().optional(),
  estimated_duration_mins: Joi.number().integer().positive().optional(),
});

const createStopSchema = Joi.object({
  stop_name: Joi.string().trim().min(2).max(120).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  landmark: Joi.string().trim().max(150).allow("", null).optional(),
});

module.exports = {
  createBusSchema,
  updateBusSchema,
  createRouteSchema,
  createStopSchema,
};
