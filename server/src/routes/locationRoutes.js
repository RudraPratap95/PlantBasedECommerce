const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');

router.get('/reverse', locationController.reverseGeocode);
router.get('/search', locationController.searchLocation);
router.post('/delivery-fee', locationController.calculateDeliveryFee);

module.exports = router;
