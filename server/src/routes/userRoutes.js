const express = require('express');
const { body } = require('express-validator');
const ApiError = require('../utils/apiError');
const { authMiddleware } = require('../middleware/authMiddleware');
const { getProfile, updateProfile } = require('../controllers/userController');

const router = express.Router();

const ensureUserRole = (req, res, next) => {
  if (req.user.role !== 'user') {
    return next(new ApiError(403, 'Only passenger accounts can access this route'));
  }
  next();
};

router.use(authMiddleware, ensureUserRole);

router.get('/me', getProfile);
router.put(
  '/me',
  [
    body('firstName').optional().isLength({ min: 2 }).withMessage('First name must be at least 2 characters'),
    body('lastName').optional().isLength({ min: 2 }).withMessage('Last name must be at least 2 characters'),
    body('contactNo')
      .optional()
      .isLength({ min: 6 })
      .withMessage('Contact number must contain at least 6 digits'),
  ],
  updateProfile
);

module.exports = router;


