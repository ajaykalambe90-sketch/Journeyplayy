const { ottBundles, bookings } = require('./travel.repositories');
const videoCatalog = require('./videoCatalog.service');
const { CONTENT_PACKS, findPack } = require('./contentPacks');
const { AppError } = require('../../shared/middleware/errorHandler');

const OTT_BUNDLE_CONFIG = {
  '2hr': { durationMinutes: 120, price: 49, name: '2 Hour Journey Pack' },
  '4hr': { durationMinutes: 240, price: 89, name: '4 Hour Journey Pack' },
  '8hr': { durationMinutes: 480, price: 149, name: '8 Hour Journey Pack' },
  'full_trip': { durationMinutes: 0, price: 199, name: 'Full Trip Access' }, // Duration set dynamically
};

/** Bundle pricing plus the live shelves (titles, runtimes, previews) from MongoDB. */
async function getAvailableBundles(journeyDurationMinutes = null) {
  const catalog = await videoCatalog.listPacks();
  const bundles = Object.entries(OTT_BUNDLE_CONFIG).map(([bundleType, config]) => ({
    bundleType,
    ...config,
    contentPacks: catalog.packs,
  }));

  // For full_trip, calculate dynamic duration
  if (journeyDurationMinutes) {
    const fullTrip = bundles.find(b => b.bundleType === 'full_trip');
    if (fullTrip) {
      fullTrip.durationMinutes = journeyDurationMinutes + 120; // Journey + 2hr buffer
      fullTrip.name = `Full Trip (${Math.round(journeyDurationMinutes/60)}hr journey + 2hr buffer)`;
    }
  }

  return { bundles, contentPacks: catalog.packs, catalogAvailable: catalog.available };
}

async function getBundlesForBooking(bookingId, userId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }

  // Get journey duration from schedule
  const trainService = require('./train.service');
  const schedule = await trainService.getTrainDetails(booking.scheduleId, booking.journeyDate);
  const journeyDurationMinutes = schedule.durationMinutes;

  return getAvailableBundles(journeyDurationMinutes);
}

async function selectBundle({ bookingId, userId, bundleType, contentPack, startAt }) {
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  if (booking.paymentStatus !== 'paid') {
    throw new AppError('Complete payment before adding OTT bundle', 400, 'PAYMENT_REQUIRED');
  }

  const config = OTT_BUNDLE_CONFIG[bundleType];
  if (!config) {
    throw new AppError('Invalid bundle type', 400, 'INVALID_BUNDLE');
  }

  // The pack id is taxonomy, so it validates even with Mongo offline; the
  // catalogue details attached to the response come from the videos collection.
  const validPack = findPack(contentPack);
  if (!validPack) {
    throw new AppError('Invalid content pack', 400, 'INVALID_CONTENT_PACK');
  }
  const catalog = await videoCatalog.listPacks();
  const contentPackDetails =
    catalog.packs.find((pack) => pack.id === contentPack) ||
    { ...validPack, videoCount: 0, totalMinutes: 0, sampleVideos: [] };

  // Get journey duration for full_trip
  let durationMinutes = config.durationMinutes;
  if (bundleType === 'full_trip') {
    const trainService = require('./train.service');
    const schedule = await trainService.getTrainDetails(booking.scheduleId, booking.journeyDate);
    durationMinutes = schedule.durationMinutes + 120; // Journey + 2hr buffer
  }

  const ottBundle = await ottBundles.create({
    travelBookingId: bookingId,
    userId,
    bundleType,
    contentPack,
    durationMinutes,
    price: config.price,
  });

  return {
    ...ottBundle,
    contentPackDetails,
  };
}

async function getUserActiveBundles(userId) {
  return ottBundles.getActiveForUser(userId);
}

async function activateBundleForJourney(bookingId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) return null;

  const bundles = await ottBundles.findByTravelBookingId(bookingId);
  const pendingBundles = bundles.filter(b => b.status === 'pending');

  const trainService = require('./train.service');
  const schedule = await trainService.getTrainDetails(booking.scheduleId, booking.journeyDate);

  const journeyStart = new Date(schedule.departureTime);
  const journeyEnd = new Date(schedule.arrivalTime);

  const results = [];
  for (const bundle of pendingBundles) {
    const activated = await ottBundles.activate(bundle.id, journeyStart, journeyEnd);
    results.push(activated);
  }

  return results;
}

async function checkStreamingAccess(userId, videoId) {
  const activeBundles = await getUserActiveBundles(userId);
  if (activeBundles.length === 0) {
    return { hasAccess: false, reason: 'NO_ACTIVE_BUNDLE' };
  }

  // Check if any bundle covers this content pack
  // In production, you'd check video's genre/category against bundle's contentPack
  const bundle = activeBundles[0]; // Simplified - first active bundle
  const remainingMinutes = Math.ceil((new Date(bundle.expiresAt) - new Date()) / (1000 * 60));

  if (remainingMinutes <= 0) {
    await ottBundles.expire(bundle.id);
    return { hasAccess: false, reason: 'BUNDLE_EXPIRED' };
  }

  return {
    hasAccess: true,
    bundle: {
      id: bundle.id,
      bundleType: bundle.bundleType,
      contentPack: bundle.contentPack,
      remainingMinutes,
      expiresAt: bundle.expiresAt,
    },
  };
}

async function consumeStreamingTime(userId, minutes) {
  // In a full implementation, you'd track consumed minutes per bundle
  // For now, just verify access exists
  const access = await checkStreamingAccess(userId);
  if (!access.hasAccess) {
    throw new AppError('No active streaming access', 403, 'NO_STREAMING_ACCESS');
  }
  if (access.bundle.remainingMinutes < minutes) {
    throw new AppError('Insufficient streaming time remaining', 403, 'INSUFFICIENT_TIME');
  }
  return { success: true, remainingMinutes: access.bundle.remainingMinutes - minutes };
}

module.exports = {
  getAvailableBundles,
  getBundlesForBooking,
  selectBundle,
  getUserActiveBundles,
  activateBundleForJourney,
  checkStreamingAccess,
  consumeStreamingTime,
  OTT_BUNDLE_CONFIG,
  CONTENT_PACKS,
};