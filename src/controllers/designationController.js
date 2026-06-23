const Designation = require('../models/Designation');
const { Employee } = require('../models/EmployeeModal');
const {
  sendSuccess,
  sendCreated,
  sendNotFound,
  sendBadRequest,
  sendForbidden,
} = require('../utils/response');


const getAllDesignations = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
    } = req.query;


    const skip = (Number(page) - 1) * Number(limit);
    

    const designations = await Designation.find({}).skip(skip).limit(Number(limit));
    const total = await Designation.countDocuments();
    

   return res.status(201).json({
    data:designations,
    success: true,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
   })

  } catch (error) {
    next(error);
  }
};


const getDesignationById = async (req, res, next) => {
  try {
    const designation = await Designation.findById(req.params.id)

    if (!designation) return sendNotFound(res, 'Designation not found');

    return sendSuccess(res, designation);
  } catch (error) {
    next(error);
  }
};


const createDesignation = async (req, res, next) => {
  try {
    const { designationName } = req.body;

    const existingDesignation = await Designation.findOne({
      designationName: designationName.trim()
    });

    if (existingDesignation) {
      return sendBadRequest(
        res,
        "Designation already exists"
      );
    }


    const designation = await Designation.create({
      ...req.body,
    });


    return sendCreated(
      res,
      designation,
      "Designation created successfully"
    );

  } catch (error) {
    next(error);
  }
};

const updateDesignation = async (req, res, next) => {
  try {
    const { designationName } = req.body;


    
    if (designationName) {
      const existingDesignation = await Designation.findOne({
        designationName: designationName.trim(),
        _id: { $ne: req.params.id }
      });

      if (existingDesignation) {
        return sendBadRequest(
          res,
          "Designation name already exists"
        );
      }
    }


    const designation = await Designation.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );


    if (!designation) {
      return sendNotFound(res, "Designation not found");
    }


    return sendSuccess(
      res,
      designation,
      "Designation updated successfully"
    );

  } catch (error) {
    next(error);
  }
};


const deleteDesignation = async (req, res, next) => {
  try {
    const designation = await Designation.findById(req.params.id);
    if (!designation) return sendNotFound(res, 'Designation not found');

    const assignedCount = await Employee.countDocuments({ designation: req.params.id });
    if (assignedCount > 0) {
      return sendBadRequest(
        res,
        `Cannot delete designation. ${assignedCount} employee(s) are currently assigned to it`
      );
    }

    await Designation.findByIdAndDelete(req.params.id)

    return sendSuccess(res, null, `Designation "${designation.designationName}" deleted successfully`);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllDesignations,
  getDesignationById,
  createDesignation,
  updateDesignation,
  deleteDesignation,
};