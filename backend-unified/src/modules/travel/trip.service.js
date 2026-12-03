const { bookings, schedules, hotelBookings, cabBookings, ottBundles } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

/** One booking plus everything attached to it, in the shape the trip screen needs. */
async function enrichBooking(booking) {
  if (!booking) return null;

  const [schedule, hotelBooking, bundles, cabBooking] = await Promise.all([
    schedules.findForDate(booking.scheduleId, booking.journeyDate),
    hotelBookings.findByTravelBookingId(booking.id),
    ottBundles.findByTravelBookingId(booking.id),
    cabBookings.findByTravelBookingId(booking.id),
  ]);

  return {
    ...booking,
    schedule,
    hotelBooking: hotelBooking || null,
    ottBundle: bundles.length ? bundles[0] : null,
    ottBundles: bundles,
    cabBooking: cabBooking || null,
  };
}

async function getTrip(bookingId, userId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  if (booking.userId !== userId) throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  return enrichBooking(booking);
}

async function listTrips(userId) {
  const list = await bookings.findByUserId(userId, { limit: 100 });
  const trips = await Promise.all(list.map(enrichBooking));
  return trips.sort((a, b) => {
    const left = a.schedule ? new Date(a.schedule.departureTime).getTime() : 0;
    const right = b.schedule ? new Date(b.schedule.departureTime).getTime() : 0;
    return left - right;
  });
}

/** Refresh a cab into a realistic lifecycle state when its pickup is close. */
async function advanceCab(cab) {
  if (!cab) return null;
  const cabService = require('./cab.service');
  const pickup = new Date(cab.pickupTime).getTime();
  const now = Date.now();

  if (cab.status === 'confirmed' && now >= pickup - 15 * 60 * 1000) {
    return cabService.autoBookOnArrival(cab.id);
  }
  if (cab.status === 'driver_assigned' && now >= pickup + 40 * 60 * 1000) {
    return cabService.completeCabBooking(cab.id, cab.estimatedFare);
  }
  return cab;
}

module.exports = { enrichBooking, getTrip, listTrips, advanceCab };
