const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const controller = require('./localGuide.controller');

const router = express.Router();

router.get('/recommendations', controller.recommendations);
router.get('/saved', authenticate, controller.listSaved);
router.post('/saved', authenticate, controller.toggleSaved);
router.get('/bookings/:bookingId', authenticate, controller.forBooking);

module.exports = router;
