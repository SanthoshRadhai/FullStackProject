const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const Ticket = require('../models/Ticket');
const Route = require('../models/Route');
const Train = require('../models/Train');
const Passenger = require('../models/Passenger');

const buildValidationError = (errors) =>
  errors.array().map((err) => `${err.param}: ${err.msg}`).join(', ');

const resolveUserId = (userField) => {
  if (!userField) {
    return null;
  }

  if (typeof userField === 'string') {
    return userField;
  }

  if (userField._id) {
    return userField._id.toString();
  }

  return userField.toString();
};

const ensureOwnershipOrAdmin = (req, ticket) => {
  if (req.user.role === 'admin') {
    return;
  }

  const ownerId = resolveUserId(ticket.user);
  if (!ownerId || ownerId !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to access this ticket');
  }
};

const findRouteWindow = async ({ trainId, routeCode, sourceStation, destinationStation }) => {
  const departure = await Route.findOne({
    train: trainId,
    routeCode,
    currentStation: sourceStation,
  }).lean();

  if (!departure) {
    throw new ApiError(404, 'Source station not found on selected route');
  }

  const arrival = await Route.findOne({
    train: trainId,
    routeCode,
    currentStation: destinationStation,
    timeFromStart: { $gt: departure.timeFromStart },
  }).lean();

  if (!arrival) {
    throw new ApiError(400, 'Destination must be after the source station on the route');
  }

  const segments = await Route.find({
    train: trainId,
    routeCode,
    timeFromStart: { $gte: departure.timeFromStart, $lt: arrival.timeFromStart },
  })
    .sort({ timeFromStart: 1 })
    .lean();

  if (!segments.length) {
    throw new ApiError(400, 'Route segment could not be resolved');
  }

  return { departure, arrival, segments };
};

const computeFare = (duration, passengerCount) => {
  const perMinuteRate = 2.5;
  const baseFare = 80;
  const pricePerPassenger = Math.max(baseFare, Math.round(duration * perMinuteRate));
  return pricePerPassenger * passengerCount;
};

const attachPassengers = async (tickets) => {
  if (!tickets.length) {
    return tickets;
  }

  const ids = tickets.map((ticket) => ticket._id);
  const passengers = await Passenger.find({ ticket: { $in: ids } }).lean();
  const grouped = passengers.reduce((acc, passenger) => {
    const key = passenger.ticket.toString();
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(passenger);
    return acc;
  }, {});

  return tickets.map((ticket) => ({
    ...ticket,
    passengers: grouped[ticket._id.toString()] || [],
  }));
};

exports.bookTicket = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  if (req.user.role !== 'user') {
    return next(new ApiError(403, 'Only passenger accounts can book tickets'));
  }

  const {
    trainId,
    routeCode,
    sourceStation,
    destinationStation,
    contactNo,
    email,
    passengers,
  } = req.body;

  const passengerCount = passengers.length;
  const train = await Train.findById(trainId);
  if (!train) {
    return next(new ApiError(404, 'Train not found'));
  }

  const { departure, arrival, segments } = await findRouteWindow({
    trainId,
    routeCode,
    sourceStation,
    destinationStation,
  });

  const duration = arrival.timeFromStart - departure.timeFromStart;
  if (duration <= 0) {
    return next(new ApiError(400, 'Invalid travel duration'));
  }

  const minSeats = segments.reduce(
    (min, segment) => Math.min(min, segment.remainingSeats),
    Number.MAX_SAFE_INTEGER
  );

  if (minSeats < passengerCount) {
    return next(new ApiError(400, 'Not enough seats available for the selected segment'));
  }

  const price = computeFare(duration, passengerCount);

  const ticket = await Ticket.create({
    user: req.user._id,
    train: trainId,
    routeCode,
    sourceStation,
    destinationStation,
    price,
    email: email || req.user.email,
    contactNo: contactNo || req.user.contactNo,
    noOfPassenger: passengerCount,
    departureTimeFromStart: departure.timeFromStart,
    arrivalTimeFromStart: arrival.timeFromStart,
    departureDate: departure.currentDate,
    arrivalDate: arrival.currentDate,
    duration,
  });

  const passengerDocs = passengers.map((passenger) => ({
    ticket: ticket._id,
    name: passenger.name.trim(),
    age: passenger.age,
    gender: passenger.gender.toUpperCase(),
  }));
  await Passenger.insertMany(passengerDocs);

  await Route.updateMany(
    {
      train: trainId,
      routeCode,
      timeFromStart: { $gte: departure.timeFromStart, $lt: arrival.timeFromStart },
    },
    { $inc: { remainingSeats: -passengerCount } }
  );

  const createdTicket = await Ticket.findById(ticket._id)
    .populate('train', 'trainName runsOn startTime totalSeats')
    .populate('user', 'firstName lastName email contactNo')
    .lean();

  const [enriched] = await attachPassengers([createdTicket]);

  res.status(201).json({
    success: true,
    data: enriched,
  });
});

exports.getMyTickets = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? {} : { user: req.user._id };

  const tickets = await Ticket.find(query)
    .sort({ createdAt: -1 })
    .populate('train', 'trainName runsOn startTime totalSeats')
    .populate('user', 'firstName lastName email contactNo')
    .lean();

  const enriched = await attachPassengers(tickets);
  res.json({ success: true, data: enriched });
});

exports.getTicketById = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { ticketId } = req.params;
  const ticket = await Ticket.findById(ticketId)
    .populate('train', 'trainName runsOn startTime totalSeats')
    .populate('user', 'firstName lastName email contactNo')
    .lean();

  if (!ticket) {
    return next(new ApiError(404, 'Ticket not found'));
  }

  ensureOwnershipOrAdmin(req, ticket);

  const [enriched] = await attachPassengers([ticket]);
  res.json({ success: true, data: enriched });
});

exports.cancelTicket = asyncHandler(async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, buildValidationError(errors)));
  }

  const { ticketId } = req.params;
  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    return next(new ApiError(404, 'Ticket not found'));
  }

  ensureOwnershipOrAdmin(req, ticket);

  if (ticket.status === 'cancelled') {
    return next(new ApiError(400, 'Ticket is already cancelled'));
  }

  await Route.updateMany(
    {
      train: ticket.train,
      routeCode: ticket.routeCode,
      timeFromStart: {
        $gte: ticket.departureTimeFromStart,
        $lt: ticket.arrivalTimeFromStart,
      },
    },
    { $inc: { remainingSeats: ticket.noOfPassenger } }
  );

  ticket.status = 'cancelled';
  await ticket.save();

  res.json({ success: true, message: 'Ticket cancelled successfully' });
});


