const pg = require('../../config/db.postgres');

const mapBooking = (r) => r && {
  id: String(r.id),
  userId: String(r.user_id),
  scheduleId: String(r.schedule_id),
  journeyDate: r.journey_date
    ? (r.journey_date instanceof Date
        ? r.journey_date.toISOString().slice(0, 10)
        : String(r.journey_date).slice(0, 10))
    : null,
  classType: r.class_type,
  status: r.status,
  pnr: r.pnr,
  totalAmount: Number(r.total_amount),
  fare: r.fare || null,
  paymentStatus: r.payment_status,
  cabConsent: r.cab_consent,
  cabBookingId: r.cab_booking_id ? String(r.cab_booking_id) : null,
  hotelBookingId: r.hotel_booking_id ? String(r.hotel_booking_id) : null,
  contactPhone: r.contact_phone,
  contactEmail: r.contact_email,
  passengers: r.passengers,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
};

const mapSchedule = (r) => r && {
  id: String(r.id),
  transportType: r.transport_type,
  operatorName: r.operator_name,
  operatorCode: r.operator_code,
  vehicleNumber: r.vehicle_number,
  vehicleName: r.vehicle_name,
  originCode: r.origin_code,
  originName: r.origin_name,
  destinationCode: r.destination_code,
  destinationName: r.destination_name,
  departureTime: r.departure_time instanceof Date ? r.departure_time.toISOString() : r.departure_time,
  arrivalTime: r.arrival_time instanceof Date ? r.arrival_time.toISOString() : r.arrival_time,
  durationMinutes: r.duration_minutes,
  daysOfOperation: r.days_of_operation,
  classTypes: r.class_types,
  baseFare: Number(r.base_fare),
  availableSeats: r.available_seats,
  amenities: r.amenities,
};

const mapHotel = (r) => r && {
  id: String(r.id),
  name: r.name,
  address: r.address,
  city: r.city,
  stationCode: r.station_code,
  airportCode: r.airport_code,
  distanceKm: Number(r.distance_km),
  rating: Number(r.rating),
  pricePerNight: Number(r.price_per_night),
  amenities: r.amenities || [],
  images: r.images || [],
  checkInTime: r.check_in_time,
  checkOutTime: r.check_out_time,
  acceptsLateArrival: r.accepts_late_arrival,
  description: r.description,
  roomTypes: r.room_types || [],
};

const mapCabBooking = (r) => r && {
  id: String(r.id),
  travelBookingId: String(r.travel_booking_id),
  userId: String(r.user_id),
  status: r.status,
  pickupLocation: r.pickup_location,
  dropLocation: r.drop_location,
  pickupTime: r.pickup_time instanceof Date ? r.pickup_time.toISOString() : r.pickup_time,
  estimatedFare: Number(r.estimated_fare),
  actualFare: r.actual_fare != null ? Number(r.actual_fare) : null,
  provider: r.provider,
  providerBookingId: r.provider_booking_id,
  driverDetails: r.driver_details,
  fareEstimate: r.fare_estimate,
  consentGivenAt: r.consent_given_at,
  confirmedAt: r.confirmed_at,
  driverAssignedAt: r.driver_assigned_at,
  completedAt: r.completed_at,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
};

const mapOTTBundle = (r) => r && {
  id: String(r.id),
  travelBookingId: String(r.travel_booking_id),
  userId: String(r.user_id),
  bundleType: r.bundle_type,
  contentPack: r.content_pack,
  durationMinutes: r.duration_minutes,
  price: Number(r.price),
  status: r.status,
  startedAt: r.started_at,
  expiresAt: r.expires_at,
  createdAt: r.created_at,
};

const mapHotelBooking = (r) => r && {
  hotelBookingId: String(r.id),
  bookingId: String(r.travel_booking_id),
  userId: String(r.user_id),
  hotelId: String(r.hotel_id),
  hotelName: r.hotel_name,
  hotel: r.hotel_snapshot,
  roomType: r.room_type,
  checkInDate: r.check_in_date instanceof Date
    ? r.check_in_date.toISOString().slice(0, 10)
    : String(r.check_in_date).slice(0, 10),
  checkOutDate: r.check_out_date instanceof Date
    ? r.check_out_date.toISOString().slice(0, 10)
    : String(r.check_out_date).slice(0, 10),
  guests: r.guests,
  rooms: r.rooms,
  nights: r.nights,
  totalAmount: Number(r.total_amount),
  contactPhone: r.contact_phone,
  contactEmail: r.contact_email,
  reference: r.reference,
  status: r.status,
  createdAt: r.created_at,
};

const mapLocalRecommendation = (r) => r && {
  id: String(r.id),
  destination: r.destination,
  category: r.category,
  name: r.name,
  description: r.description,
  address: r.address,
  rating: Number(r.rating),
  priceLevel: r.price_level,
  openingHours: r.opening_hours,
  distanceFromStation: Number(r.distance_from_station),
  tags: r.tags || [],
  imageUrl: r.image_url,
};

/*
  Schedules are stored once with concrete timestamps. A search for date D shifts
  each row by (D - its own date), so the time of day survives and overnight
  arrivals keep their +1 day offset.
*/
const SHIFTED = `
  s.departure_time + ($DATE$::date - s.departure_time::date) AS departure_time,
  s.arrival_time + ($DATE$::date - s.departure_time::date) AS arrival_time
`;

const bookings = {
  async create({
    userId,
    scheduleId,
    journeyDate,
    classType,
    passengers,
    contactPhone,
    contactEmail,
    cabConsent,
    cabPickupLocation,
    cabDropLocation,
    totalAmount,
    fare,
  }) {
    const { rows } = await pg.query(
      `INSERT INTO travel_bookings
       (user_id, schedule_id, journey_date, class_type, passengers, contact_phone, contact_email,
        cab_consent, cab_pickup_location, cab_drop_location, total_amount, fare, status, payment_status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending','pending')
       RETURNING *`,
      [
        userId,
        scheduleId,
        journeyDate,
        classType,
        JSON.stringify(passengers),
        contactPhone,
        contactEmail,
        cabConsent,
        cabPickupLocation,
        cabDropLocation,
        totalAmount,
        JSON.stringify(fare || null),
      ]
    );
    return mapBooking(rows[0]);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM travel_bookings WHERE id = $1', [id]);
    return mapBooking(rows[0]);
  },

  async findByUserId(userId, { limit = 50, offset = 0, status } = {}) {
    let query = 'SELECT * FROM travel_bookings WHERE user_id = $1';
    const params = [userId];
    let paramIndex = 2;

    if (status) {
      query += ` AND status = $${paramIndex++}`;
      params.push(status);
    }

    query += ` ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex}`;
    params.push(limit, offset);

    const { rows } = await pg.query(query, params);
    return rows.map(mapBooking);
  },

  async updateStatus(id, status) {
    const { rows } = await pg.query(
      'UPDATE travel_bookings SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    return mapBooking(rows[0]);
  },

  async updatePaymentStatus(id, paymentStatus, pnr = null) {
    const { rows } = await pg.query(
      `UPDATE travel_bookings
       SET payment_status = $1, status = CASE WHEN $1 = 'paid' THEN 'confirmed' ELSE status END,
           pnr = COALESCE($2, pnr), updated_at = NOW()
       WHERE id = $3 RETURNING *`,
      [paymentStatus, pnr, id]
    );
    return mapBooking(rows[0]);
  },

  async updateCabBookingId(id, cabBookingId) {
    const { rows } = await pg.query(
      'UPDATE travel_bookings SET cab_booking_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [cabBookingId, id]
    );
    return mapBooking(rows[0]);
  },

  async updateCabRoute(id, { pickupLocation, dropLocation, cabConsent }) {
    const { rows } = await pg.query(
      `UPDATE travel_bookings
       SET cab_consent = $1, cab_pickup_location = COALESCE($2, cab_pickup_location),
           cab_drop_location = COALESCE($3, cab_drop_location), updated_at = NOW()
       WHERE id = $4 RETURNING *`,
      [cabConsent, pickupLocation || null, dropLocation || null, id]
    );
    return mapBooking(rows[0]);
  },

  async updateHotelBookingId(id, hotelBookingId) {
    const { rows } = await pg.query(
      'UPDATE travel_bookings SET hotel_booking_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [hotelBookingId, id]
    );
    return mapBooking(rows[0]);
  },
};

const schedules = {
  async search({ origin, destination, date, transportType = 'train' }) {
    const travelDate = date || new Date().toISOString().slice(0, 10);
    const dayOfWeek = new Date(`${travelDate}T00:00:00`).getDay();
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

    const { rows } = await pg.query(
      `SELECT s.*,
              s.departure_time + (($4::date - s.departure_time::date) * INTERVAL '1 day') AS departure_time,
              s.arrival_time + (($4::date - s.departure_time::date) * INTERVAL '1 day') AS arrival_time
       FROM transport_schedules s
       WHERE s.origin_code = $1
         AND s.destination_code = $2
         AND s.transport_type = $3
         AND $5 = ANY(s.days_of_operation)
         AND s.available_seats > 0
       ORDER BY s.departure_time`,
      [origin.toUpperCase(), destination.toUpperCase(), transportType, travelDate, dayNames[dayOfWeek]]
    );
    return rows.map(mapSchedule);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM transport_schedules WHERE id = $1', [id]);
    return mapSchedule(rows[0]);
  },

  /** The same train, resolved onto a specific travel date. */
  async findForDate(id, date) {
    const travelDate = date || new Date().toISOString().slice(0, 10);
    const { rows } = await pg.query(
      `SELECT s.*,
              s.departure_time + (($2::date - s.departure_time::date) * INTERVAL '1 day') AS departure_time,
              s.arrival_time + (($2::date - s.departure_time::date) * INTERVAL '1 day') AS arrival_time
       FROM transport_schedules s WHERE s.id = $1`,
      [id, travelDate]
    );
    return mapSchedule(rows[0]);
  },

  async updateAvailability(id, seatsDelta) {
    const { rows } = await pg.query(
      'UPDATE transport_schedules SET available_seats = available_seats + $1 WHERE id = $2 RETURNING *',
      [seatsDelta, id]
    );
    return mapSchedule(rows[0]);
  },

  async count() {
    const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM transport_schedules');
    return rows[0].count;
  },
};

const hotels = {
  async suggest({ stationCode, airportCode, arrivalTime, checkInDate, checkOutDate, guests, rooms, maxPrice }) {
    const hour = parseInt(String(arrivalTime || '12:00').split(':')[0], 10);
    const isLateArrival = hour >= 22 || hour < 6;

    let query = 'SELECT * FROM hotel_suggestions WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (stationCode) {
      query += ` AND station_code = $${paramIndex++}`;
      params.push(stationCode.toUpperCase());
    }
    if (airportCode) {
      query += ` AND airport_code = $${paramIndex++}`;
      params.push(airportCode.toUpperCase());
    }
    if (isLateArrival) {
      query += ' AND accepts_late_arrival = TRUE';
    }
    if (maxPrice) {
      query += ` AND price_per_night <= $${paramIndex++}`;
      params.push(maxPrice);
    }

    query += ' ORDER BY distance_km ASC, rating DESC, price_per_night ASC LIMIT 10';

    const { rows } = await pg.query(query, params);
    return rows.map(mapHotel);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM hotel_suggestions WHERE id = $1', [id]);
    return mapHotel(rows[0]);
  },

  async count() {
    const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM hotel_suggestions');
    return rows[0].count;
  },
};

const hotelBookings = {
  async create({
    travelBookingId,
    userId,
    hotelId,
    hotelName,
    hotelSnapshot,
    roomType,
    checkInDate,
    checkOutDate,
    guests,
    rooms,
    nights,
    totalAmount,
    contactPhone,
    contactEmail,
    reference,
  }) {
    const { rows } = await pg.query(
      `INSERT INTO hotel_bookings
       (travel_booking_id, user_id, hotel_id, hotel_name, hotel_snapshot, room_type,
        check_in_date, check_out_date, guests, rooms, nights, total_amount,
        contact_phone, contact_email, reference, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,'confirmed')
       RETURNING *`,
      [
        travelBookingId,
        userId,
        hotelId,
        hotelName,
        JSON.stringify(hotelSnapshot),
        JSON.stringify(roomType),
        checkInDate,
        checkOutDate,
        guests,
        rooms,
        nights,
        totalAmount,
        contactPhone,
        contactEmail,
        reference,
      ]
    );
    return mapHotelBooking(rows[0]);
  },

  async findByTravelBookingId(travelBookingId) {
    const { rows } = await pg.query(
      'SELECT * FROM hotel_bookings WHERE travel_booking_id = $1 ORDER BY created_at DESC LIMIT 1',
      [travelBookingId]
    );
    return mapHotelBooking(rows[0]);
  },
};

const cabBookings = {
  async create({
    travelBookingId,
    userId,
    pickupLocation,
    dropLocation,
    pickupTime,
    estimatedFare,
    fareEstimate,
    provider,
    consentGivenAt,
  }) {
    const { rows } = await pg.query(
      `INSERT INTO cab_bookings
       (travel_booking_id, user_id, pickup_location, drop_location, pickup_time,
        estimated_fare, fare_estimate, provider, status, consent_given_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'consented',$9)
       RETURNING *`,
      [
        travelBookingId,
        userId,
        pickupLocation,
        dropLocation,
        pickupTime,
        estimatedFare,
        JSON.stringify(fareEstimate || null),
        provider || 'uber',
        consentGivenAt,
      ]
    );
    return mapCabBooking(rows[0]);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM cab_bookings WHERE id = $1', [id]);
    return mapCabBooking(rows[0]);
  },

  async findByTravelBookingId(travelBookingId) {
    const { rows } = await pg.query(
      'SELECT * FROM cab_bookings WHERE travel_booking_id = $1 ORDER BY created_at DESC LIMIT 1',
      [travelBookingId]
    );
    return mapCabBooking(rows[0]);
  },

  async updateStatus(id, status, updates = {}) {
    const setClause = ['status = $2'];
    const values = [id, status];
    let paramIndex = 3;

    for (const [key, value] of Object.entries(updates)) {
      const column = key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
      setClause.push(`${column} = $${paramIndex++}`);
      values.push(value instanceof Date ? value : value);
    }

    setClause.push('updated_at = NOW()');

    const { rows } = await pg.query(
      `UPDATE cab_bookings SET ${setClause.join(', ')} WHERE id = $1 RETURNING *`,
      values
    );
    return mapCabBooking(rows[0]);
  },

  async findPendingConfirmation(beforeHours = 24) {
    const { rows } = await pg.query(
      `SELECT * FROM cab_bookings
       WHERE status = 'consented'
         AND pickup_time <= NOW() + ($1 || ' hours')::interval
         AND pickup_time > NOW()
       ORDER BY pickup_time`,
      [beforeHours]
    );
    return rows.map(mapCabBooking);
  },
};

const ottBundles = {
  async create({ travelBookingId, userId, bundleType, contentPack, durationMinutes, price }) {
    const { rows } = await pg.query(
      `INSERT INTO ott_bundles
       (travel_booking_id, user_id, bundle_type, content_pack, duration_minutes, price, status)
       VALUES ($1,$2,$3,$4,$5,$6,'pending')
       RETURNING *`,
      [travelBookingId, userId, bundleType, contentPack, durationMinutes, price]
    );
    return mapOTTBundle(rows[0]);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM ott_bundles WHERE id = $1', [id]);
    return mapOTTBundle(rows[0]);
  },

  async findByTravelBookingId(travelBookingId) {
    const { rows } = await pg.query(
      'SELECT * FROM ott_bundles WHERE travel_booking_id = $1 ORDER BY created_at DESC',
      [travelBookingId]
    );
    return rows.map(mapOTTBundle);
  },

  async findByUserId(userId) {
    const { rows } = await pg.query(
      'SELECT * FROM ott_bundles WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return rows.map(mapOTTBundle);
  },

  async activate(id, journeyStartTime, journeyEndTime) {
    const expiresAt = new Date(new Date(journeyEndTime).getTime() + 2 * 60 * 60 * 1000);
    const { rows } = await pg.query(
      `UPDATE ott_bundles
       SET status = 'active', started_at = $2, expires_at = $3
       WHERE id = $1 RETURNING *`,
      [id, journeyStartTime, expiresAt]
    );
    return mapOTTBundle(rows[0]);
  },

  async expire(id) {
    const { rows } = await pg.query(
      "UPDATE ott_bundles SET status = 'expired' WHERE id = $1 RETURNING *",
      [id]
    );
    return mapOTTBundle(rows[0]);
  },

  async getActiveForUser(userId) {
    const { rows } = await pg.query(
      `SELECT * FROM ott_bundles
       WHERE user_id = $1 AND status = 'active' AND expires_at > NOW()
       ORDER BY expires_at`,
      [userId]
    );
    return rows.map(mapOTTBundle);
  },
};

const localRecommendations = {
  async findByDestination(destination, { categories, budget, tags, limit = 20 } = {}) {
    let query = 'SELECT * FROM local_recommendations WHERE LOWER(destination) = LOWER($1)';
    const params = [destination];
    let paramIndex = 2;

    if (categories && categories.length > 0) {
      query += ` AND category = ANY($${paramIndex++})`;
      params.push(categories);
    }
    if (budget) {
      query += ` AND price_level = $${paramIndex++}`;
      params.push(budget);
    }
    if (tags && tags.length > 0) {
      query += ` AND tags && $${paramIndex++}`;
      params.push(tags);
    }

    query += ` ORDER BY rating DESC, distance_from_station ASC LIMIT $${paramIndex}`;
    params.push(limit);

    const { rows } = await pg.query(query, params);
    return rows.map(mapLocalRecommendation);
  },

  async findById(id) {
    const { rows } = await pg.query('SELECT * FROM local_recommendations WHERE id = $1', [id]);
    return mapLocalRecommendation(rows[0]);
  },

  async create(recommendation) {
    const { rows } = await pg.query(
      `INSERT INTO local_recommendations
       (destination, category, name, description, address, rating, price_level,
        opening_hours, distance_from_station, tags, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        recommendation.destination,
        recommendation.category,
        recommendation.name,
        recommendation.description,
        recommendation.address,
        recommendation.rating,
        recommendation.priceLevel,
        recommendation.openingHours,
        recommendation.distanceFromStation,
        recommendation.tags,
        recommendation.imageUrl,
      ]
    );
    return mapLocalRecommendation(rows[0]);
  },

  async count() {
    const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM local_recommendations');
    return rows[0].count;
  },
};

const savedPlaces = {
  async list(userId, bookingId) {
    const { rows } = await pg.query(
      `SELECT sp.place_id, sp.saved_at, r.*
       FROM saved_places sp
       JOIN local_recommendations r ON r.id = sp.place_id
       WHERE sp.user_id = $1 AND sp.booking_id = $2
       ORDER BY sp.saved_at DESC`,
      [userId, bookingId]
    );
    return rows.map((row) => ({
      bookingId: String(bookingId),
      placeId: String(row.place_id),
      savedAt: row.saved_at,
      place: mapLocalRecommendation(row),
    }));
  },

  async toggle(userId, bookingId, placeId) {
    const existing = await pg.query(
      'SELECT id FROM saved_places WHERE user_id = $1 AND booking_id = $2 AND place_id = $3',
      [userId, bookingId, placeId]
    );

    if (existing.rows.length) {
      await pg.query('DELETE FROM saved_places WHERE id = $1', [existing.rows[0].id]);
      return { saved: false };
    }

    await pg.query(
      'INSERT INTO saved_places (user_id, booking_id, place_id) VALUES ($1,$2,$3)',
      [userId, bookingId, placeId]
    );
    return { saved: true };
  },
};

module.exports = {
  bookings,
  schedules,
  hotels,
  hotelBookings,
  cabBookings,
  ottBundles,
  localRecommendations,
  savedPlaces,
};
