const express = require('express');
const router = express.Router();

const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} = require('../controllers/employeeController');

const { authenticate, adminOnly, authorize } = require('../middleware/auth');
const {
  validate,
  createEmployeeSchema,
  updateEmployeeSchema,
} = require('../middleware/validation');


router.route('/')
  .get(authenticate,authorize('admin','employee'), getAllEmployees)
  .post(
    authenticate,
    authorize('admin'),
    validate(createEmployeeSchema),
    createEmployee
  );

router.route('/:id')
  .put(
    authenticate,
    authorize('admin'),
    validate(updateEmployeeSchema),
    updateEmployee
  )
  .delete(
    authenticate,
    authorize('admin'),
    deleteEmployee
  );

module.exports = router;