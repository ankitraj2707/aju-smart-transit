const Joi = require("joi");

const registerStudentSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(8).max(128).required(),
  university_id: Joi.string().trim().min(3).max(50).optional(),
  phone: Joi.string()
    .trim()
    .pattern(/^[0-9+\-\s]{10,15}$/)
    .optional(),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required(),
});

const updateApprovalSchema = Joi.object({
  status: Joi.string().valid("approved", "rejected").required(),
});

module.exports = {
  registerStudentSchema,
  loginSchema,
  updateApprovalSchema,
};
