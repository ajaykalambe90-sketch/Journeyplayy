const trainService = require('./train.service');
const tripService = require('./trip.service');
const { bookings } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

/** Attach the priced class list a schedule offers (same shape as search results). */
function withClasses(schedule) {
  if (!schedule) return schedule;
  return { ...schedule, classes: trainService.pricedClasses(schedule) };
}

const generatePnr = () =>
  `JP${Date.now().toString(36).slice(-3).toUpperCase()}${Math.floor(100 + Math.random() * 899)}`;

const searchTrains = async (req, res, next) => {
  try {
    const { origin, destination, date, transportType } = req.validated.query;
    const trains = await trainService.searchTrains({ origin, destination, date, transportType });
    res.json({ trains, count: trains.length });
  } catch (error) {
    next(error);
  }
};

const getTrain = async (req, res, next) => {
  try {
    const schedule = await trainService.getTrainDetails(req.params.scheduleId, req.query.date);
    res.json({ train: withClasses(schedule) });
  } catch (error) {
    next(error);
  }
};

const fareQuote = async (req, res, next) => {
  try {
    const { classType, passengers = [], journeyDate } = req.body || {};
    if (!classType) throw new AppError('classType is required', 400, 'INVALID_CLASS');
    if (!Array.isArray(passengers) || passengers.length === 0) {
      throw new AppError('Passengers are required for a quote', 400, 'NO_PASSENGERS');
    }
    const schedule = await trainService.getTrainDetails(req.params.scheduleId, journeyDate);
    const fare = await trainService.calculateFare(schedule, classType, passengers);
    res.json({ fare });
  } catch (error) {
    next(error);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const result = await trainService.createBooking({ userId: req.user.id, ...req.validated.body });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

const listBookings = async (req, res, next) => {
  try {
    const trips = await tripService.listTrips(req.user.id);
    res.json({ trips });
  } catch (error) {
    next(error);
  }
};

const getBooking = async (req, res, next) => {
  try {
    const trip = await tripService.getTrip(req.params.id, req.user.id);
    res.json({ trip });
  } catch (error) {
    next(error);
  }
};

const payBooking = async (req, res, next) => {
  try {
    const booking = await bookings.findById(req.params.id);
    if (!booking) throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    if (booking.userId !== req.user.id) throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
    if (booking.status === 'cancelled') throw new AppError('Booking was cancelled', 400, 'ALREADY_CANCELLED');

    if (booking.paymentStatus !== 'paid') {
      // Razorpay is not configured, so payment is simulated: the client treats
      // this as the verify step and the booking is marked paid with a PNR.
      const pnr = generatePnr();
      await trainService.confirmBooking(booking.id, pnr);
    }

    const trip = await tripService.getTrip(booking.id, req.user.id);
    res.json({ trip, payment: { status: 'paid', method: req.body?.method || 'upi', simulated: true } });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const booking = await trainService.cancelBooking(req.params.id, req.user.id);
    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchTrains,
  getTrain,
  fareQuote,
  createBooking,
  listBookings,
  getBooking,
  payBooking,
  cancelBooking,
  withClasses,
};
