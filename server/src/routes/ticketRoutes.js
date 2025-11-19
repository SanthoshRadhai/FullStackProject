const express = require('express');
const { body, param } = require('express-validator');
const { authMiddleware } = require('../middleware/authMiddleware');
const { bookTicket, getMyTickets, getTicketById, cancelTicket } = require('../controllers/ticketController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getMyTickets);

router.post(
  '/',
  [
    body('trainId').isMongoId().withMessage('Valid trainId is required'),
    body('routeCode').isInt({ min: 0 }).withMessage('Valid routeCode is required'),
    body('sourceStation').notEmpty().withMessage('Source station is required'),
    body('destinationStation').notEmpty().withMessage('Destination station is required'),
    body('contactNo')
      .optional()
      .isLength({ min: 6 })
      .withMessage('Contact number must contain at least 6 digits'),
    body('email').optional().isEmail().withMessage('Provide a valid email'),
    body('passengers').isArray({ min: 1 }).withMessage('At least one passenger is required'),
    body('passengers.*.name').notEmpty().withMessage('Passenger name is required'),
    body('passengers.*.age').isInt({ min: 1 }).withMessage('Passenger age must be positive'),
    body('passengers.*.gender')
      .customSanitizer((value) => (typeof value === 'string' ? value.toUpperCase() : value))
      .isIn(['M', 'F', 'O'])
      .withMessage('Passenger gender must be M, F, or O'),
  ],
  bookTicket
);

router.get('/:ticketId', [param('ticketId').isMongoId()], getTicketById);
router.patch('/:ticketId/cancel', [param('ticketId').isMongoId()], cancelTicket);

module.exports = router;


