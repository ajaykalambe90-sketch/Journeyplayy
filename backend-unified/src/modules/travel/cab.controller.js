const cabService = require('./cab.service');
const { advanceCab, enrichBooking } = require('./trip.service');
const { bookings } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

const estimate = async (req, res, next) => {
  try {
    const { pickupLocation, dropLocation, provider = 'uber' } = req.body || {};
    if (!pickupLocation || !dropLocation) {
      throw new AppError('Pickup and drop locations required', 400, 'MISSING_LOCATIONS');
    }
    const fareEstimate = await cabService.estimateFare(pickupLocation, dropLocation, provider);
    res.json({ fareEstimate });
  } catch (error) {
    next(error);
  }
};

const consent = async (req, res, next) => {
  try {
    const { travelBookingId, consent, pickupLocation, dropLocation, pickupTime, provider } =
      req.validated.body;
    const result = await cabService.createCabConsent({
      travelBookingId,
      userId: req.user.id,
      consent,
      pickupLocation,
      dropLocation,
      pickupTime,
      provider,
    });

    if (result.consentGiven) {
      await bookings.updateCabRoute(travelBookingId, {
        pickupLocation,
        dropLocation,
        cabConsent: true,
      });
    }

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const getCab = async (req, res, next) => {
  try {
    const trip = await enrichBooking(await bookings.findById(req.params.travelBookingId));
    if (!trip) throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    if (trip.userId !== req.user.id) throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');

    const cab = await advanceCab(trip.cabBooking);
    res.json({ cab: cab || null });
  } catch (error) {
    next(error);
  }
};

const confirm = async (req, res, next) => {
  try {
    const { travelBookingId } = req.params;
    const { confirm } = req.body || {};
    if (typeof confirm !== 'boolean') {
      throw new AppError('confirm must be a boolean', 400, 'INVALID_BODY');
    }

    const existing = await cabService.getCabBookingByTravelBooking(travelBookingId, req.user.id);
    if (!existing) throw new AppError('Cab booking not found', 404, 'CAB_NOT_FOUND');

    const cab = await cabService.confirmCabBooking(existing.id, req.user.id, confirm);
    res.json({ cab });
  } catch (error) {
    next(error);
  }
};

module.exports = { estimate, consent, getCab, confirm };
