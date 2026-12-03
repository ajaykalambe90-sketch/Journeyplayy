const { cabBookings, bookings } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');
const env = require('../../config/env');

const CAB_PROVIDERS = ['uber', 'ola', 'rapido'];
const BASE_FARE_PER_KM = {
  uber: 12,
  ola: 10,
  rapido: 8, // bike taxi
};

async function estimateFare(pickupLocation, dropLocation, provider = 'uber') {
  // TODO: Integrate with actual provider APIs for distance/ETA
  // For now, use mock distance calculation
  const mockDistance = getMockDistance(pickupLocation, dropLocation);
  const rate = BASE_FARE_PER_KM[provider] || BASE_FARE_PER_KM.uber;
  const baseFare = Math.round(mockDistance * rate);
  const surgeMultiplier = 1.0 + Math.random() * 0.5; // 1.0x to 1.5x
  const estimatedFare = Math.round(baseFare * surgeMultiplier);

  return {
    distanceKm: mockDistance,
    baseFare,
    surgeMultiplier: Math.round(surgeMultiplier * 100) / 100,
    estimatedFare,
    provider,
    currency: 'INR',
  };
}

function getMockDistance(pickup, drop) {
  // Simple mock based on string length - replace with actual geocoding
  const pickupHash = pickup.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  const dropHash = drop.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  return Math.abs(pickupHash - dropHash) % 30 + 5; // 5-35 km
}

async function createCabConsent({ travelBookingId, userId, consent, pickupLocation, dropLocation, pickupTime, provider = 'uber' }) {
  const travelBooking = await bookings.findById(travelBookingId);
  if (!travelBooking) {
    throw new AppError('Travel booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (travelBooking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }

  if (!consent) {
    return { consentGiven: false };
  }

  if (!pickupLocation || !dropLocation) {
    throw new AppError('Pickup and drop locations required when consenting to cab', 400, 'MISSING_LOCATIONS');
  }

  // Default pickup time to arrival time if not specified
  const schedule = await require('./train.service').getTrainDetails(
    travelBooking.scheduleId,
    travelBooking.journeyDate
  );
  const effectivePickupTime = pickupTime || schedule.arrivalTime;

  const fareEstimate = await estimateFare(pickupLocation, dropLocation, provider);

  const cabBooking = await cabBookings.create({
    travelBookingId,
    userId,
    pickupLocation,
    dropLocation,
    pickupTime: effectivePickupTime,
    estimatedFare: fareEstimate.estimatedFare,
    fareEstimate,
    provider,
    consentGivenAt: new Date(),
  });

  // Update travel booking with cab booking ID
  await bookings.updateCabBookingId(travelBookingId, cabBooking.id);

  return {
    consentGiven: true,
    cabBooking: {
      ...cabBooking,
      fareEstimate,
    },
  };
}

async function confirmCabBooking(bookingId, userId, confirm) {
  const cabBooking = await cabBookings.findById(bookingId);
  if (!cabBooking) {
    throw new AppError('Cab booking not found', 404, 'CAB_NOT_FOUND');
  }
  if (cabBooking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  if (cabBooking.status !== 'consented') {
    throw new AppError(`Cannot confirm cab in status: ${cabBooking.status}`, 400, 'INVALID_STATUS');
  }

  if (!confirm) {
    return cabBookings.updateStatus(bookingId, 'cancelled');
  }

  // TODO: Call provider API to book cab
  // For now, simulate booking
  const provider = cabBooking.provider || 'uber';
  const mockProviderBookingId = `${provider.toUpperCase()}-${Date.now()}`;

  return cabBookings.updateStatus(bookingId, 'confirmed', {
    provider,
    providerBookingId: mockProviderBookingId,
    confirmedAt: new Date(),
  });
}

async function getCabBookingDetails(bookingId, userId) {
  const cabBooking = await cabBookings.findById(bookingId);
  if (!cabBooking) {
    throw new AppError('Cab booking not found', 404, 'CAB_NOT_FOUND');
  }
  if (cabBooking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  return cabBooking;
}

async function getCabBookingByTravelBooking(travelBookingId, userId) {
  const cabBooking = await cabBookings.findByTravelBookingId(travelBookingId);
  if (!cabBooking) {
    return null;
  }
  if (cabBooking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  return cabBooking;
}

async function sendConfirmationReminders() {
  const pendingCabs = await cabBookings.findPendingConfirmation(24);
  const results = [];

  for (const cab of pendingCabs) {
    // TODO: Send push notification / SMS / Email
    console.log(`[REMINDER] Cab confirmation needed for booking ${cab.id}, pickup at ${cab.pickupTime}`);
    results.push({
      cabBookingId: cab.id,
      travelBookingId: cab.travelBookingId,
      userId: cab.userId,
      pickupTime: cab.pickupTime,
      reminderSentAt: new Date(),
    });
  }

  return results;
}

async function autoBookOnArrival(cabBookingId) {
  const cabBooking = await cabBookings.findById(cabBookingId);
  if (!cabBooking || cabBooking.status !== 'confirmed') {
    return { success: false, reason: 'Invalid status' };
  }

  // TODO: Call provider API to dispatch cab
  // Simulate driver assignment
  const driverDetails = {
    name: 'Driver ' + Math.random().toString(36).substr(2, 4),
    phone: '+91-98765-43210',
    vehicleNumber: 'MH12-AB-' + Math.floor(1000 + Math.random() * 9000),
    vehicleModel: 'Swift Dzire',
    rating: (4.5 + Math.random() * 0.5).toFixed(1),
  };

  return cabBookings.updateStatus(cabBookingId, 'driver_assigned', {
    driverDetails,
    driverAssignedAt: new Date(),
  });
}

async function completeCabBooking(cabBookingId, actualFare) {
  return cabBookings.updateStatus(cabBookingId, 'completed', {
    actualFare,
    completedAt: new Date(),
  });
}

module.exports = {
  estimateFare,
  createCabConsent,
  confirmCabBooking,
  getCabBookingDetails,
  getCabBookingByTravelBooking,
  sendConfirmationReminders,
  autoBookOnArrival,
  completeCabBooking,
  CAB_PROVIDERS,
};