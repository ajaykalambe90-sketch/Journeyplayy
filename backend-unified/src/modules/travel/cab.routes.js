const express = require('express');
const { authenticate } = require('../../shared/middleware/auth');
const { validate } = require('../../shared/middleware/validation');
const { cabConsentSchema } = require('./travel.schemas');
const controller = require('./cab.controller');

const router = express.Router();

router.post('/estimate', authenticate, controller.estimate);
router.post('/consent', authenticate, validate(cabConsentSchema), controller.consent);
router.get('/trip/:travelBookingId', authenticate, controller.getCab);
router.post('/trip/:travelBookingId/confirm', authenticate, controller.confirm);

module.exports = router;
