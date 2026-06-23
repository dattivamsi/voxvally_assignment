const jwt = require('jsonwebtoken');
const { Employee, ROLES } = require('../models/EmployeeModal');
const { sendUnauthorized, sendForbidden } = require('../utils/response');


const authenticate = async (req, res, next) => {
  
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendUnauthorized(res, 'No token provided');
    }

    const token = authHeader.split(' ')[1];
    console.log(token,process.env.ACCESS_TOKEN_SECRET)

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return sendUnauthorized(res, 'Token expired. Please login again');
      }
      console.log(err)
      return sendUnauthorized(res, 'Invalid token');
    }

    const employee = await Employee.findById(decoded.id).populate('designation', 'designationName status');

    if (!employee) {
      return sendUnauthorized(res, 'User no longer exists');
    }


    req.user = employee;
    next();
  } catch (error) {
    return sendUnauthorized(res, 'Authentication failed');
  }
};


const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    
    return res.status(403).join({
      success:false,
      message:'Access denied. Admin privileges required'
    })
  }
  next();
};


const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendForbidden(res, `Access denied. Allowed roles: ${roles.join(', ')}`);
    }
    next();
  };
};

module.exports = { authenticate, adminOnly, authorize };