const jwt = require('jsonwebtoken');

const generateAccessToken = (employee) => {
  return jwt.sign(
    {
      id: employee._id,
      role: employee.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: '1d' }
  );
};

const generateRefreshToken = (employee) => {
  return jwt.sign(
    {
      id: employee._id,
    },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: '7d' }
  );
};

module.exports={generateAccessToken,generateRefreshToken}