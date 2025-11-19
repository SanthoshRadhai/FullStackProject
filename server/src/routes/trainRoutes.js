const express = require('express');
const { searchTrains, getRoute, getAllTrains } = require('../controllers/trainController');

const router = express.Router();

router.get('/', getAllTrains);
router.get('/search', searchTrains);
router.get('/:trainId/route', getRoute);

module.exports = router;

