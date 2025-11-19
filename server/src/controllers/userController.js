const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

const buildValidationError = (errors) =>
  errors.array().map((err) => `${err.param}: ${err.msg}`).join(', ');

exports.getProfile = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'user') {
    return next(new ApiError(403, 'Only passenger accounts can access this resource'));
  }

  const user = await User.findById(req.user._id).select('-password').lean();
  if (!user) {
    return next(new ApiError(404, 'User not found'));
  }

  res.json({ success: true, data: user });
});

exports.updateProfile = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  if (req.user.role !== 'user') {
    return next(new ApiError(403, 'Only passenger accounts can update profile details'));
  }

  const { firstName, lastName, contactNo } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new ApiError(404, 'User not found'));
  }

  if (contactNo && contactNo !== user.contactNo) {
    const existing = await User.findOne({ contactNo });
    if (existing) {
      return next(new ApiError(409, 'Contact number already in use'));
    }
    user.contactNo = contactNo;
  }

  if (firstName) {
    user.firstName = firstName.trim();
  }

  if (lastName) {
    user.lastName = lastName.trim();
  }

  await user.save();

  res.json({
    success: true,
    data: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      contactNo: user.contactNo,
    },
  });
});


