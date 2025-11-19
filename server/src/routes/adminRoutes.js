const express = require('express');
const { body } = require('express-validator');
const { login, getAllTrains, getAllBookings } = require('../controllers/adminController');
const { addTrainWithRoute, deleteTrain } = require('../controllers/trainController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/login',
  [body('email').isEmail(), body('password').isLength({ min: 6 })],
  login
);

router.use(authMiddleware, adminMiddleware);

router.get('/trains', getAllTrains);
router.post('/trains', addTrainWithRoute);
router.delete('/trains/:trainId', deleteTrain);
router.get('/bookings', getAllBookings);

module.exports = router;

