const guideService = require('./localGuide.service');
const { savedPlaces, bookings, localRecommendations } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

const asArray = (value) => {
  if (!value) return undefined;
  if (Array.isArray(value)) return value.flatMap((v) => String(v).split(',')).filter(Boolean);
  return String(value).split(',').map((v) => v.trim()).filter(Boolean);
};

const recommendations = async (req, res, next) => {
  try {
    const { destination, budget, tags } = req.query;
    if (!destination) throw new AppError('destination is required', 400, 'MISSING_DESTINATION');

    const result = await guideService.getRecommendations({
      destination,
      categories: asArray(req.query.categories),
      budget,
      tags: asArray(req.query.tags),
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const forBooking = async (req, res, next) => {
  try {
    const result = await guideService.getRecommendationsForBooking(req.params.bookingId, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const requireOwnedBooking = async (bookingId, userId) => {
  const booking = await bookings.findById(bookingId);
  if (!booking) throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  if (booking.userId !== userId) throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  return booking;
};

const listSaved = async (req, res, next) => {
  try {
    const { bookingId } = req.query;
    if (!bookingId) throw new AppError('bookingId is required', 400, 'MISSING_BOOKING');
    await requireOwnedBooking(bookingId, req.user.id);
    const items = await savedPlaces.list(req.user.id, bookingId);
    res.json({ items });
  } catch (error) {
    next(error);
  }
};

const toggleSaved = async (req, res, next) => {
  try {
    const { bookingId, placeId } = req.body || {};
    if (!bookingId || !placeId) {
      throw new AppError('bookingId and placeId are required', 400, 'MISSING_FIELDS');
    }
    await requireOwnedBooking(bookingId, req.user.id);
    const place = await localRecommendations.findById(placeId);
    if (!place) throw new AppError('Place not found', 404, 'PLACE_NOT_FOUND');

    const result = await savedPlaces.toggle(req.user.id, bookingId, placeId);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { recommendations, forBooking, listSaved, toggleSaved };
