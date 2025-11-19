const express = require('express');
const { body } = require('express-validator');
const { register, login, changePassword } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('firstName').isLength({ min: 2 }).withMessage('First name is required'),
    body('lastName').isLength({ min: 2 }).withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('contactNo')
      .isLength({ min: 6 })
      .withMessage('Contact number must have at least 6 digits'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  login
);

router.post(
  '/change-password',
  authMiddleware,
  [
    body('currentPassword')
      .isLength({ min: 6 })
      .withMessage('Current password must be at least 6 characters'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  changePassword
);

module.exports = router;


