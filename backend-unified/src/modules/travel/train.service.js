const { schedules, bookings } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

const CLASS_PRICING = {
  sleeper: { baseMultiplier: 1.0, name: 'Sleeper' },
  '3ac': { baseMultiplier: 1.8, name: '3AC' },
  '2ac': { baseMultiplier: 2.5, name: '2AC' },
  '1ac': { baseMultiplier: 4.0, name: '1AC' },
  chair_car: { baseMultiplier: 1.2, name: 'Chair Car' },
  executive: { baseMultiplier: 2.0, name: 'Executive' },
  economy: { baseMultiplier: 1.0, name: 'Economy' },
  business: { baseMultiplier: 2.2, name: 'Business' },
  first: { baseMultiplier: 3.5, name: 'First Class' },
  // bus seating
  seater: { baseMultiplier: 1.0, name: 'Seater' },
  ac_seater: { baseMultiplier: 1.6, name: 'AC Seater' },
  ac_sleeper: { baseMultiplier: 2.1, name: 'AC Sleeper' },
  luxury: { baseMultiplier: 3.0, name: 'Luxury Sleeper' },
};

const PASSENGER_FARE = {
  adult: 1.0,
  child: 0.5, // 5-12 years
  infant: 0.1, // 0-5 years
  senior: 0.9, // 60+
};

/** The priced class list a schedule offers — shared by search and by single-schedule reads. */
function pricedClasses(schedule) {
  return Object.entries(schedule.classTypes || {})
    .filter(([, available]) => available)
    .map(([classType]) => {
      const pricing = CLASS_PRICING[classType] || { baseMultiplier: 1, name: classType };
      return {
        classType,
        name: pricing.name,
        multiplier: pricing.baseMultiplier,
        baseFare: Math.round(schedule.baseFare * pricing.baseMultiplier),
      };
    });
}

async function searchTrains({ origin, destination, date, transportType = 'train' }) {
  const results = await schedules.search({ origin, destination, date, transportType });
  return results.map((schedule) => ({ ...schedule, classes: pricedClasses(schedule) }));
}

async function getTrainDetails(scheduleId, date) {
  const schedule = date ? await schedules.findForDate(scheduleId, date) : await schedules.findById(scheduleId);
  if (!schedule) {
    throw new AppError('Train not found', 404, 'SCHEDULE_NOT_FOUND');
  }
  return schedule;
}

async function calculateFare(schedule, classType, passengers) {
  const pricing = CLASS_PRICING[classType];
  if (!pricing) {
    throw new AppError('Invalid class type', 400, 'INVALID_CLASS');
  }

  let total = 0;
  const breakdown = [];

  for (const passenger of passengers) {
    let multiplier = PASSENGER_FARE.adult;
    if (passenger.age <= 5) multiplier = PASSENGER_FARE.infant;
    else if (passenger.age <= 12) multiplier = PASSENGER_FARE.child;
    else if (passenger.age >= 60) multiplier = PASSENGER_FARE.senior;

    const fare = Math.round(schedule.baseFare * pricing.baseMultiplier * multiplier);
    total += fare;
    breakdown.push({
      passenger: passenger.name,
      age: passenger.age,
      fare,
      category: passenger.age <= 5 ? 'infant' : passenger.age <= 12 ? 'child' : passenger.age >= 60 ? 'senior' : 'adult',
    });
  }

  // Add taxes and fees (approximately 5%)
  const taxes = Math.round(total * 0.05);
  const serviceFee = 50; // Flat service fee

  return {
    baseFare: total,
    taxes,
    serviceFee,
    totalAmount: total + taxes + serviceFee,
    breakdown,
  };
}

async function createBooking({ userId, scheduleId, journeyDate, classType, passengers, contactPhone, contactEmail, cabConsent, cabPickupLocation, cabDropLocation }) {
  const travelDate = journeyDate || new Date().toISOString().slice(0, 10);
  const schedule = await schedules.findForDate(scheduleId, travelDate);
  if (!schedule) {
    throw new AppError('Schedule not found', 404, 'SCHEDULE_NOT_FOUND');
  }

  if (schedule.availableSeats < passengers.length) {
    throw new AppError('Not enough seats available', 400, 'INSUFFICIENT_SEATS');
  }

  const fare = await calculateFare(schedule, classType, passengers);

  const booking = await bookings.create({
    userId,
    scheduleId,
    journeyDate: travelDate,
    classType,
    passengers,
    contactPhone,
    contactEmail,
    cabConsent,
    cabPickupLocation,
    cabDropLocation,
    totalAmount: fare.totalAmount,
    fare,
  });

  // Reserve seats
  await schedules.updateAvailability(scheduleId, -passengers.length);

  return { booking, fare };
}

async function getBookingDetails(bookingId, userId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  return booking;
}

async function getUserBookings(userId, filters = {}) {
  return bookings.findByUserId(userId, filters);
}

async function confirmBooking(bookingId, pnr) {
  return bookings.updatePaymentStatus(bookingId, 'paid', pnr);
}

async function cancelBooking(bookingId, userId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }
  if (booking.status === 'cancelled') {
    throw new AppError('Booking already cancelled', 400, 'ALREADY_CANCELLED');
  }
  if (booking.status === 'completed') {
    throw new AppError('Cannot cancel completed journey', 400, 'CANNOT_CANCEL');
  }

  // Release seats
  await schedules.updateAvailability(booking.scheduleId, booking.passengers.length);

  return bookings.updateStatus(bookingId, 'cancelled');
}

module.exports = {
  searchTrains,
  pricedClasses,
  getTrainDetails,
  calculateFare,
  createBooking,
  getBookingDetails,
  getUserBookings,
  confirmBooking,
  cancelBooking,
  CLASS_PRICING,
  PASSENGER_FARE,
};