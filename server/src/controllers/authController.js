const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const User = require('../models/User');

const buildValidationError = (errors) =>
  errors.array().map((err) => `${err.param}: ${err.msg}`).join(', ');

exports.register = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { firstName, lastName, email, contactNo, password } = req.body;
  const normalizedContact = String(contactNo);

  const existingUser = await User.findOne({ $or: [{ email }, { contactNo: normalizedContact }] });
  if (existingUser) {
    return next(new ApiError(409, 'Email or contact number already exists'));
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    contactNo: normalizedContact,
    password,
  });

  const token = generateToken({ id: user._id, role: user.role });
  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      contactNo: user.contactNo,
      role: user.role,
    },
  });
});

exports.login = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return next(new ApiError(401, 'Invalid credentials'));
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return next(new ApiError(401, 'Invalid credentials'));
  }

  const token = generateToken({ id: user._id, role: user.role });
  res.json({
    success: true,
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      contactNo: user.contactNo,
      role: user.role,
    },
  });
});

exports.changePassword = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    return next(new ApiError(404, 'User not found'));
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return next(new ApiError(400, 'Current password is incorrect'));
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password updated successfully' });
});

