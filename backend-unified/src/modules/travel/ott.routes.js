const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const controller = require('./ott.controller');

const router = express.Router();

router.get('/packages', controller.packages);
router.get('/packs', controller.packs);
router.get('/packs/:packId', controller.pack);
router.get('/videos/:videoId', controller.video);
router.get('/mine', authenticate, controller.mine);
router.get('/bookings/:bookingId', authenticate, controller.forBooking);
router.post('/bookings/:bookingId/select', authenticate, controller.select);

module.exports = router;
