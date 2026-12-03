const hotelService = require('./hotel.service');
const { AppError } = require('../../shared/middleware/errorHandler');

const suggest = async (req, res, next) => {
  try {
    const { stationCode, airportCode, arrivalTime, checkInDate, checkOutDate, guests, rooms, maxPrice } =
      req.validated.query;
    const hotels = await hotelService.suggestHotels({
      stationCode,
      airportCode,
      arrivalTime,
      checkInDate,
      checkOutDate,
      guests,
      rooms,
      maxPrice,
    });
    res.json({ hotels, count: hotels.length });
  } catch (error) {
    next(error);
  }
};

const getHotel = async (req, res, next) => {
  try {
    const hotel = await hotelService.getHotelDetails(req.params.hotelId);
    res.json({ hotel });
  } catch (error) {
    next(error);
  }
};

const bookHotel = async (req, res, next) => {
  try {
    const {
      bookingId,
      hotelId,
      roomTypeId,
      checkInDate,
      checkOutDate,
      guests,
      rooms,
      contactPhone,
      contactEmail,
    } = req.body || {};

    if (!bookingId) throw new AppError('bookingId is required', 400, 'MISSING_BOOKING');
    if (!hotelId) throw new AppError('hotelId is required', 400, 'MISSING_HOTEL');
    if (!checkInDate || !checkOutDate) {
      throw new AppError('checkInDate and checkOutDate are required', 400, 'MISSING_DATES');
    }

    const hotelBooking = await hotelService.bookHotel({
      bookingId,
      hotelId,
      userId: req.user.id,
      roomTypeId,
      checkInDate,
      checkOutDate,
      guests,
      rooms,
      contactPhone,
      contactEmail,
    });
    res.status(201).json({ hotelBooking });
  } catch (error) {
    next(error);
  }
};

module.exports = { suggest, getHotel, bookHotel };
