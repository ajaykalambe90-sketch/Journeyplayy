const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const { validate } = require('../../shared/middleware/validation');
const { bookSchema } = require('./travel.schemas');
const controller = require('./travel.controller');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(bookSchema), controller.createBooking);
router.get('/', controller.listBookings);
router.get('/:id', controller.getBooking);
router.get('/:id/trip', controller.getBooking);
router.post('/:id/pay', controller.payBooking);
router.post('/:id/cancel', controller.cancelBooking);

module.exports = router;
