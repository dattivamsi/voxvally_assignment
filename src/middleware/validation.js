const Joi = require('joi');
const { sendBadRequest } = require('../utils/response');

/**
 * Middleware factory for request body validation
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((d) => ({
        field: d.context.label,
        message: d.message.replace(/"/g, ''),
      }));
      return sendBadRequest(res, 'Validation failed', errors);
    }

    req.body = value;
    next();
  };
};


const loginSchema = Joi.object({
  identifier: Joi.string().trim().required().label('Username or email'),
  password: Joi.string().required().label('Password'),
});


const createEmployeeSchema = Joi.object({
  firstName: Joi.string().trim().max(50).required().label('First name'),
  lastName: Joi.string().trim().max(50).required().label('Last name'),
  email: Joi.string().email().lowercase().required().label('Email'),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-().]{7,20}$/)
    .optional()
    .allow('')
    .label('Phone'),
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .lowercase()
    .required()
    .label('Username'),
  password: Joi.string().min(6).required().label('Password'),
  department: Joi.string().trim().max(100).required().label('Department'),
  designation: Joi.string()
    .optional(),
  joiningDate: Joi.date().optional(),
  status: Joi.boolean().default(true).label('Status'),
  role: Joi.string().valid('admin', 'employee').default('employee').label('Role'),
});

const updateEmployeeSchema = Joi.object({
  firstName: Joi.string().trim().max(50).optional().label('First name'),
  lastName: Joi.string().trim().max(50).optional().label('Last name'),
  email: Joi.string().email().lowercase().optional().label('Email'),
  phone: Joi.string()
    .pattern(/^\+?[\d\s\-().]{7,20}$/)
    .optional()
    .allow('')
    .label('Phone'),
  username: Joi.string().alphanum().min(3).max(30).lowercase().optional().label('Username'),
  password: Joi.string().min(6).optional().label('Password'),
  department: Joi.string().trim().max(100).optional().label('Department'),
  designation: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .optional()
    .label('Designation'),
  joiningDate: Joi.date().iso().optional().label('Joining date'),
  status: Joi.boolean().optional().label('Status'),
  role: Joi.string().valid('admin', 'employee').optional().label('Role'),
});


const createDesignationSchema = Joi.object({
  designationName: Joi.string().trim().max(100).required().label('Designation name'),
  description: Joi.string().trim().max(500).optional().allow('').label('Description'),
  status: Joi.boolean().default(true).label('Status'),
});

const updateDesignationSchema = Joi.object({
  designationName: Joi.string().trim().max(100).optional().label('Designation name'),
  description: Joi.string().trim().max(500).optional().allow('').label('Description'),
  status: Joi.boolean().optional().label('Status'),
});

module.exports = {
  validate,
  loginSchema,
  createEmployeeSchema,
  updateEmployeeSchema,
  createDesignationSchema,
  updateDesignationSchema,
};