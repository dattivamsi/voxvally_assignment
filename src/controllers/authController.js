const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs')
const { Employee } = require('../models/EmployeeModal');
const { sendSuccess, sendUnauthorized, sendBadRequest } = require('../utils/response');
const { generateAccessToken, generateRefreshToken } = require('../utils/helpers')


const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  }); 
};


const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return sendBadRequest(
        res,
        'Identifier and password are required'
      );
    }

    const employee = await Employee.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { username: identifier.toLowerCase() },
      ],
    })
      .select('+password')
      .populate('designation', 'designationName status');

    if (!employee) {
      return sendUnauthorized(res, 'Invalid credentials');
    }

    if (!employee.status) {
      return sendUnauthorized(
        res,
        'Your account is inactive. Please contact administrator'
      );
    }
    
    const isPasswordValid = await bcrypt.compare(
        password,
        employee.password
        );

    if (!isPasswordValid) {
      return sendUnauthorized(res, 'Invalid credentials');
    }

    const accessToken = generateAccessToken(employee);
    const refreshToken = generateRefreshToken(employee);

    employee.refreshToken = refreshToken;
    await employee.save();

    const employeeData = {
  name: `${employee.firstName} ${employee.lastName}`,
  email: employee.email,
  phone: employee.phone,
};

    return sendSuccess(
      res,
      {
        accessToken,
        refreshToken,
        employee: employeeData,
      },
      'Login successful'
    );
  } catch (error) {
    next(error);
  }
};


const logout = async (req, res) => {
  
  return sendSuccess(res, null, 'Logged out successfully');
};

const adminRegister = async (req, res, next) => {
  try {
    const { role, email, username, phone, designation } = req.body;


    // Only admin can be created
    if (role !== "admin") {
      return sendBadRequest(
        res,
        "Only admin users can be created."
      );
    }


    
    const existingAdmin = await Employee.findOne({
      role: "admin"
    });

    if (existingAdmin) {
      return sendBadRequest(
        res,
        "Admin account already exists. Cannot create another admin."
      );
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
    const hashedPassword = await bcrypt.hash(
      req.body.password,
      salt
    );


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

module.exports = { login, logout, adminRegister };