const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const { validate } = require('../../shared/middleware/validation');
const { searchSchema } = require('./travel.schemas');
const controller = require('./travel.controller');

const router = express.Router();

router.get('/search', validate(searchSchema), controller.searchTrains);
router.get('/:scheduleId', controller.getTrain);
router.post('/:scheduleId/fare', authenticate, controller.fareQuote);

module.exports = router;
