const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const { validate } = require('../../shared/middleware/validation');
const { hotelSuggestSchema } = require('./travel.schemas');
const controller = require('./hotel.controller');

const router = express.Router();

router.get('/suggest', validate(hotelSuggestSchema), controller.suggest);
router.get('/:hotelId', controller.getHotel);
router.post('/book', authenticate, controller.bookHotel);

module.exports = router;
