const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const Train = require('../models/Train');
const Route = require('../models/Route');

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // We only care about the date component
  return new Date(date.toISOString().split('T')[0]);
};

const getMinRouteCode = async (trainId) => {
  const doc = await Route.findOne({ train: trainId }).sort({ routeCode: 1 }).lean();
  return doc ? doc.routeCode : null;
};

const buildRouteWindowFilter = (trainId, routeCode, start, end) => ({
  train: trainId,
  routeCode,
  timeFromStart: { $gt: start, $lte: end },
});

exports.getAllTrains = asyncHandler(async (req, res) => {
  const trains = await Train.find().lean();
  res.json({ success: true, data: trains });
});

exports.searchTrains = asyncHandler(async (req, res, next) => {
  const { source, destination, date } = req.query;
  if (!source || !destination || !date) {
    return next(new ApiError(400, 'source, destination and date are required'));
  }

  const travelDate = formatDate(date);
  if (!travelDate) {
    return next(new ApiError(400, 'Invalid travel date'));
  }

  const departureRoutes = await Route.find({
    currentStation: source,
    currentDate: travelDate,
  })
    .populate('train')
    .lean();

  const results = [];

  for (const departure of departureRoutes) {
    const arrival = await Route.findOne({
      routeCode: departure.routeCode,
      train: departure.train._id,
      currentStation: destination,
      timeFromStart: { $gt: departure.timeFromStart },
    }).lean();

    if (!arrival) {
      continue;
    }

    const segments = await Route.find({
      routeCode: departure.routeCode,
      train: departure.train._id,
      timeFromStart: { $gte: departure.timeFromStart, $lte: arrival.timeFromStart },
    })
      .sort({ timeFromStart: 1 })
      .lean();

    const minSeats = segments.reduce(
      (min, segment) => Math.min(min, segment.remainingSeats),
      Number.MAX_SAFE_INTEGER
    );

    results.push({
      trainId: departure.train._id,
      routeCode: departure.routeCode,
      trainName: departure.train.trainName,
      runsOn: departure.train.runsOn,
      departureStation: source,
      arrivalStation: destination,
      departureDate: departure.currentDate,
      arrivalDate: arrival.currentDate,
      departureTimeFromStart: departure.timeFromStart,
      arrivalTimeFromStart: arrival.timeFromStart,
      duration: arrival.timeFromStart - departure.timeFromStart,
      availableSeats: minSeats,
      totalSeats: departure.train.totalSeats,
    });
  }

  res.json({ success: true, data: results });
});

exports.getRoute = asyncHandler(async (req, res, next) => {
  const { trainId } = req.params;
  const { routeCode } = req.query;

  let resolvedRouteCode = routeCode;
  if (!resolvedRouteCode) {
    resolvedRouteCode = await getMinRouteCode(trainId);
    if (!resolvedRouteCode && resolvedRouteCode !== 0) {
      return next(new ApiError(404, 'Route not found for train'));
    }
  }

  const stations = await Route.find({ train: trainId, routeCode: resolvedRouteCode })
    .sort({ timeFromStart: 1 })
    .lean();

  if (!stations.length) {
    return next(new ApiError(404, 'Route not found'));
  }

  const train = await Train.findById(trainId).lean();
  res.json({
    success: true,
    data: {
      train,
      routeCode: resolvedRouteCode,
      stations,
      origin: stations[0]?.currentStation,
      destination: stations[stations.length - 1]?.currentStation,
    },
  });
});

exports.addTrainWithRoute = asyncHandler(async (req, res, next) => {
  const { train, routes } = req.body;

  if (!train || !routes || !Array.isArray(routes) || !routes.length) {
    return next(new ApiError(400, 'train details and routes are required'));
  }

  const createdTrain = await Train.create(train);

  const maxRoute = (await Route.findOne().sort({ routeCode: -1 }).lean())?.routeCode || 0;
  let routeCode = maxRoute + 1;

  const routeDocs = routes.map((route) => ({
    ...route,
    train: createdTrain._id,
    routeCode,
  }));

  await Route.insertMany(routeDocs);

  res.status(201).json({
    success: true,
    data: {
      train: createdTrain,
      routeCode,
    },
  });
});

exports.deleteTrain = asyncHandler(async (req, res, next) => {
  const { trainId } = req.params;
  const train = await Train.findById(trainId);
  if (!train) {
    return next(new ApiError(404, 'Train not found'));
  }

  await Route.deleteMany({ train: trainId });
  await train.deleteOne();

  res.json({ success: true, message: 'Train and related routes removed' });
});

