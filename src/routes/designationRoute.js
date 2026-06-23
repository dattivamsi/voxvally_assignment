const express = require('express');
const router = express.Router();

const {
  getAllDesignations,
  getDesignationById,
  createDesignation,
  updateDesignation,
  deleteDesignation,
} = require('../controllers/designationController');

const { authenticate, authorize } = require('../middleware/auth');

const {
  validate,
  createDesignationSchema,
  updateDesignationSchema,
} = require('../middleware/validation');



router.route('/')
  .get(
    authenticate,
    authorize("admin","employee"),
    getAllDesignations
  )
  .post(
    authenticate,
    authorize("admin","employee"),
    validate(createDesignationSchema),
    createDesignation
  );


router.route('/:id')
  .get(
    authenticate,
    authorize("admin","employee"),
    getDesignationById
  )
  .put(
    authenticate,
    authorize("admin","employee"),
    validate(updateDesignationSchema),
    updateDesignation
  )
  .delete(
    authenticate,
    authorize("admin","employee"),
    deleteDesignation
  );


module.exports = router;