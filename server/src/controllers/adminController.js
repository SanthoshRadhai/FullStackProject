const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const Admin = require('../models/Admin');
const Ticket = require('../models/Ticket');
const Train = require('../models/Train');

const buildValidationError = (errors) =>
  errors.array().map((err) => `${err.param}: ${err.msg}`).join(', ');

exports.login = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { email, password } = req.body;
  const admin = await Admin.findOne({ email });
  if (!admin) {
    return next(new ApiError(401, 'Invalid credentials'));
  }

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) {
    return next(new ApiError(401, 'Invalid credentials'));
  }

  const token = generateToken({ id: admin._id, role: 'admin' });
  res.json({
    success: true,
    token,
    admin: {
      id: admin._id,
      email: admin.email,
    },
  });
});

exports.getAllTrains = asyncHandler(async (req, res) => {
  const trains = await Train.find().lean();
  res.json({ success: true, data: trains });
});

exports.getAllBookings = asyncHandler(async (req, res) => {
  const tickets = await Ticket.find()
    .populate('user', 'firstName lastName email contactNo')
    .populate('train', 'trainName runsOn startTime')
    .lean();

  res.json({ success: true, data: tickets });
});

