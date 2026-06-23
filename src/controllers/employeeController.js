const { Employee } = require('../models/EmployeeModal');
const Designation = require('../models/Designation');
const bcrypt = require('bcryptjs')

const {
  sendSuccess,
  sendCreated,
  sendNotFound,
  sendBadRequest,
  sendError,
} = require('../utils/response');

const DESIGNATION_POPULATE = { path: 'designation', select: 'designationName status' };


const LIST_SELECT = 'employeeId firstName lastName email department designation status role';


const getAllEmployees = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
    } = req.query;


    const skip = (Number(page) - 1) * Number(limit);

    const employees = await Employee.find({}).skip(skip).limit(limit)
    const total = await Employee.countDocuments({})

    return res.status(200).json({
      data:employees,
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


const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).populate(
      'designation',
      'designationName description status'
    );

    if (!employee) return sendNotFound(res, 'Employee not found');
    

    return sendSuccess(res, employee);
  } catch (error) {
    next(error);
  }
};


const createEmployee = async (req, res, next) => {
  try {
    const { role, email, username, phone, designation } = req.body;

    
    if (role !== "employee") {
      return sendBadRequest(res, "Invalid role. Only employee role is allowed.");
    }

    
    const existingEmployee = await Employee.findOne({
      $or: [
        { email },
        { username },
        { phone }
      ]
    });

    if (existingEmployee) {
      if (existingEmployee.email === email) {
        return sendBadRequest(res, "Email already exists.");
      }

      if (existingEmployee.username === username) {
        return sendBadRequest(res, "Username already exists.");
      }

      if (existingEmployee.phone === phone) {
        return sendBadRequest(res, "Phone number already exists.");
      }
    }


    if (designation) {
      const designationExists = await Designation.findById(designation);

      if (!designationExists) {
        return sendBadRequest(res, "Designation not found.");
      }
    }


    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(req.body.password, salt);


    const employeeId = `EMP-${Date.now()}`;


    const employee = await Employee.create({
      ...req.body,
      employeeId,
      password: hashedPassword
    });


    const populated = await Employee.findById(employee._id)
      .populate(DESIGNATION_POPULATE);


    return res.status(201).json({
      success: true,
      data: populated
    });


  } catch (error) {
    next(error);
  }
};


const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    const employee = await Employee.findById(id);

    if (!employee) {
      return sendNotFound(res, "Employee not found");
    }


    
    if (req.body.designation) {
      const designation = await Designation.findById(req.body.designation);

      if (!designation) {
        return sendBadRequest(res, "Designation not found");
      }

      if (!designation.status) {
        return sendBadRequest(
          res,
          "Cannot assign an inactive designation"
        );
      }
    }


    
    if (req.body.email || req.body.username) {
      const existingEmployee = await Employee.findOne({
        _id: { $ne: id },
        $or: [
          { email: req.body.email },
          { username: req.body.username }
        ]
      });

      if (existingEmployee) {
        if (existingEmployee.email === req.body.email) {
          return sendBadRequest(res, "Email already exists");
        }

        if (existingEmployee.username === req.body.username) {
          return sendBadRequest(res, "Username already exists");
        }
      }
    }


    Object.assign(employee, req.body);

    await employee.save();


    const updatedEmployee = await Employee.findById(employee._id)
      .populate(DESIGNATION_POPULATE);


    return sendSuccess(
      res,
      updatedEmployee,
      "Employee updated successfully"
    );


  } catch (error) {
    next(error);
  }
};



const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (String(req.user._id) === id) {
      return sendBadRequest(
        res,
        "You cannot delete your own account"
      );
    }


    const employee = await Employee.findById(id);

    if (!employee) {
      return sendNotFound(res, "Employee not found");
    }


    await Employee.findByIdAndDelete(id);


    return sendSuccess(
      res,
      null,
      `Employee ${employee.employeeId} deleted successfully`
    );


  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};