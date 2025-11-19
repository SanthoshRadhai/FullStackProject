const jwt = require('jsonwebtoken');
const ApiError = require('../utils/apiError');
const User = require('../models/User');
const Admin = require('../models/Admin');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authorization header missing'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role === 'admin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        return next(new ApiError(401, 'Invalid token'));
      }
      req.admin = admin;
      req.user = { role: 'admin', _id: admin._id, email: admin.email };
    } else {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new ApiError(401, 'Invalid token'));
      }
      req.user = user;
    }
    next();
  } catch (error) {
    next(new ApiError(401, 'Invalid token'));
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Admin privileges required'));
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
};

