const { hotels, bookings, hotelBookings, cabBookings } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

async function suggestHotels({ stationCode, airportCode, arrivalTime, checkInDate, checkOutDate, guests, rooms, maxPrice }) {
  if (!stationCode && !airportCode) {
    throw new AppError('Station code or airport code required', 400, 'MISSING_LOCATION');
  }

  const suggestions = await hotels.suggest({
    stationCode,
    airportCode,
    arrivalTime,
    checkInDate,
    checkOutDate,
    guests,
    rooms,
    maxPrice,
  });

  // Calculate stay duration
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

  return suggestions.map((hotel) => ({
    ...hotel,
    totalEstimatedPrice: hotel.pricePerNight * nights * rooms,
    nights,
    isLateArrival: parseInt(arrivalTime.split(':')[0]) >= 22 || parseInt(arrivalTime.split(':')[0]) < 6,
  }));
}

async function getHotelDetails(hotelId) {
  const hotel = await hotels.findById(hotelId);
  if (!hotel) {
    throw new AppError('Hotel not found', 404, 'HOTEL_NOT_FOUND');
  }
  return hotel;
}

async function bookHotel({ bookingId, hotelId, userId, roomTypeId, checkInDate, checkOutDate, guests, rooms, contactPhone, contactEmail }) {
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Travel booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }

  const hotel = await hotels.findById(hotelId);
  if (!hotel) {
    throw new AppError('Hotel not found', 404, 'HOTEL_NOT_FOUND');
  }

  const roomType =
    (hotel.roomTypes || []).find((room) => room.id === roomTypeId) ||
    (hotel.roomTypes || [])[0] ||
    { id: 'std', name: 'Standard', priceMultiplier: 1, capacity: 2, bed: 'Double' };

  const nightCount = Math.max(
    1,
    Math.ceil((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24))
  );
  const roomCount = Number(rooms) || 1;
  const totalAmount = Math.round(
    hotel.pricePerNight * (roomType.priceMultiplier || 1) * nightCount * roomCount
  );    
  const reference = `HTL-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const saved = await hotelBookings.create({
    travelBookingId: bookingId,
    userId,
    hotelId,
    hotelName: hotel.name,
    hotelSnapshot: hotel,
    roomType,
    checkInDate,
    checkOutDate,
    guests: Number(guests) || 1,
    rooms: roomCount,
    nights: nightCount,
    totalAmount,
    contactPhone: contactPhone || booking.contactPhone,
    contactEmail: contactEmail || booking.contactEmail,
    reference,
  });

  await bookings.updateHotelBookingId(bookingId, saved.hotelBookingId);

  // A consented cab should now point at the chosen hotel.
  const cab = await cabBookings.findByTravelBookingId(bookingId);
  if (cab && cab.status === 'consented') {
    await cabBookings.updateStatus(cab.id, cab.status, {
      dropLocation: `${hotel.name}, ${hotel.address}`,
    });
  }

  return { ...saved, bookingReference: saved.reference };
}

module.exports = {
  suggestHotels,
  getHotelDetails,
  bookHotel,
};