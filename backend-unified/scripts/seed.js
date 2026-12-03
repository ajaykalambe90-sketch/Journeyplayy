/*
  Seed data for local development. Safe to run repeatedly: every block is
  skipped when its table already has rows.

    bun run seed        (or: node scripts/seed.js)
*/

const bcrypt = require('bcryptjs');
const pg = require('../src/config/db.postgres');
const mongo = require('../src/config/db.mongo');
const Video = require('../src/models/video.model');
const VIDEO_CATALOG = require('./videoCatalog');

const ROOM_TYPES = [
  { id: 'std', name: 'Standard Double', priceMultiplier: 1, capacity: 2, bed: 'Queen bed' },
  { id: 'deluxe', name: 'Deluxe Twin', priceMultiplier: 1.35, capacity: 3, bed: 'Two doubles' },
  { id: 'suite', name: 'Corner Suite', priceMultiplier: 1.9, capacity: 4, bed: 'King + sofa bed' },
];

const ALL_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

const SCHEDULES = [
  { num: '12951', name: 'Mumbai Rajdhani', from: ['NDLS', 'New Delhi'], to: ['BCT', 'Mumbai Central'], dep: '16:25', arr: '08:35', offset: 1, duration: 970, fare: 1450, seats: 42, classes: { '3ac': true, '2ac': true, '1ac': true } },
  { num: '12954', name: 'August Kranti Rajdhani', from: ['NDLS', 'New Delhi'], to: ['BCT', 'Mumbai Central'], dep: '17:15', arr: '10:05', offset: 1, duration: 1010, fare: 1290, seats: 18, classes: { '3ac': true, '2ac': true, '1ac': true } },
  { num: '12952', name: 'Mumbai Rajdhani', from: ['BCT', 'Mumbai Central'], to: ['NDLS', 'New Delhi'], dep: '17:00', arr: '09:00', offset: 1, duration: 960, fare: 1450, seats: 27, classes: { '3ac': true, '2ac': true, '1ac': true } },
  { num: '12027', name: 'Mumbai–Pune Shatabdi', from: ['BCT', 'Mumbai Central'], to: ['PUNE', 'Pune Junction'], dep: '06:15', arr: '09:05', offset: 0, duration: 170, fare: 520, seats: 64, classes: { chair_car: true, executive: true } },
  { num: '12028', name: 'Pune–Mumbai Shatabdi', from: ['PUNE', 'Pune Junction'], to: ['BCT', 'Mumbai Central'], dep: '17:15', arr: '20:10', offset: 0, duration: 175, fare: 520, seats: 51, classes: { chair_car: true, executive: true } },
  { num: '12015', name: 'Ajmer Shatabdi', from: ['NDLS', 'New Delhi'], to: ['JP', 'Jaipur Junction'], dep: '06:05', arr: '10:30', offset: 0, duration: 265, fare: 480, seats: 38, classes: { chair_car: true, executive: true } },
  { num: '12016', name: 'Ajmer Shatabdi', from: ['JP', 'Jaipur Junction'], to: ['NDLS', 'New Delhi'], dep: '17:00', arr: '21:35', offset: 0, duration: 275, fare: 480, seats: 44, classes: { chair_car: true, executive: true } },
  { num: '12609', name: 'Bengaluru–Chennai Express', from: ['SBC', 'KSR Bengaluru'], to: ['MAS', 'MGR Chennai Central'], dep: '06:00', arr: '11:15', offset: 0, duration: 315, fare: 640, seats: 58, classes: { sleeper: true, '3ac': true, '2ac': true, chair_car: true } },
  { num: '12610', name: 'Chennai–Bengaluru Express', from: ['MAS', 'MGR Chennai Central'], to: ['SBC', 'KSR Bengaluru'], dep: '15:30', arr: '20:45', offset: 0, duration: 315, fare: 640, seats: 33, classes: { sleeper: true, '3ac': true, '2ac': true, chair_car: true } },
  { num: '12302', name: 'Kolkata Rajdhani', from: ['NDLS', 'New Delhi'], to: ['HWH', 'Howrah Junction'], dep: '16:50', arr: '09:55', offset: 1, duration: 1025, fare: 1690, seats: 21, classes: { '3ac': true, '2ac': true, '1ac': true } },
  { num: '12301', name: 'Howrah Rajdhani', from: ['HWH', 'Howrah Junction'], to: ['NDLS', 'New Delhi'], dep: '16:55', arr: '10:00', offset: 1, duration: 1025, fare: 1690, seats: 16, classes: { '3ac': true, '2ac': true, '1ac': true } },
];

/* Coach services across the same corridors, so the bus search has something to show. */
const BUS_SCHEDULES = [
  { num: 'RJ14 PA 2201', name: 'RSRTC Volvo AC', op: 'RSRTC', from: ['NDLS', 'New Delhi'], to: ['JP', 'Jaipur Junction'], dep: '06:40', arr: '12:10', offset: 0, duration: 330, fare: 420, seats: 34, classes: { seater: true, ac_seater: true } },
  { num: 'RJ14 PA 2214', name: 'RSRTC Express', op: 'RSRTC', from: ['JP', 'Jaipur Junction'], to: ['NDLS', 'New Delhi'], dep: '15:30', arr: '21:15', offset: 0, duration: 345, fare: 400, seats: 29, classes: { seater: true, ac_seater: true } },
  { num: 'MH01 CV 4410', name: 'Shivneri AC Coach', op: 'MSRTC', from: ['BCT', 'Mumbai Central'], to: ['PUNE', 'Pune Junction'], dep: '07:20', arr: '11:40', offset: 0, duration: 260, fare: 380, seats: 41, classes: { seater: true, ac_seater: true } },
  { num: 'MH12 CV 9052', name: 'Shivneri AC Coach', op: 'MSRTC', from: ['PUNE', 'Pune Junction'], to: ['BCT', 'Mumbai Central'], dep: '16:45', arr: '21:20', offset: 0, duration: 275, fare: 380, seats: 23, classes: { seater: true, ac_seater: true } },
  { num: 'KA01 F 7781', name: 'KSRTC Airavat Club', op: 'KSRTC', from: ['SBC', 'KSR Bengaluru'], to: ['MAS', 'MGR Chennai Central'], dep: '21:30', arr: '05:00', offset: 1, duration: 450, fare: 690, seats: 26, classes: { ac_seater: true, ac_sleeper: true, luxury: true } },
  { num: 'TN09 N 5520', name: 'SETC Ultra Deluxe', op: 'SETC', from: ['MAS', 'MGR Chennai Central'], to: ['SBC', 'KSR Bengaluru'], dep: '22:15', arr: '05:45', offset: 1, duration: 450, fare: 670, seats: 31, classes: { ac_seater: true, ac_sleeper: true } },
  { num: 'DL01 C 3366', name: 'Rajdhani Coach', op: 'Delhi Transport', from: ['NDLS', 'New Delhi'], to: ['JP', 'Jaipur Junction'], dep: '22:45', arr: '05:10', offset: 1, duration: 385, fare: 560, seats: 18, classes: { ac_sleeper: true, luxury: true } },
  // Long-distance overnight coaches, mostly on the trunk corridors.
  { num: 'DL1P C 7712', name: 'Raj Travels Volvo Sleeper', op: 'Raj Travels', from: ['NDLS', 'New Delhi'], to: ['BCT', 'Mumbai Central'], dep: '18:30', arr: '16:45', offset: 1, duration: 1335, fare: 2400, seats: 22, classes: { ac_seater: true, ac_sleeper: true, luxury: true } },
  { num: 'MH01 AT 9903', name: 'VRL Travels Sleeper', op: 'VRL Travels', from: ['BCT', 'Mumbai Central'], to: ['NDLS', 'New Delhi'], dep: '19:15', arr: '17:30', offset: 1, duration: 1335, fare: 2350, seats: 30, classes: { ac_seater: true, ac_sleeper: true } },
  { num: 'KA05 J 4417', name: 'SRS Travels Sleeper', op: 'SRS Travels', from: ['SBC', 'KSR Bengaluru'], to: ['BCT', 'Mumbai Central'], dep: '20:30', arr: '12:45', offset: 1, duration: 975, fare: 1850, seats: 24, classes: { ac_sleeper: true, luxury: true } },
  { num: 'MH01 S 3391', name: 'SRS Travels A/C Sleeper', op: 'SRS Travels', from: ['BCT', 'Mumbai Central'], to: ['SBC', 'KSR Bengaluru'], dep: '21:45', arr: '13:50', offset: 1, duration: 965, fare: 1790, seats: 19, classes: { ac_seater: true, ac_sleeper: true } },
  { num: 'MH12 Z 6620', name: 'VRL Travels Overnighter', op: 'VRL Travels', from: ['PUNE', 'Pune Junction'], to: ['SBC', 'KSR Bengaluru'], dep: '21:00', arr: '11:30', offset: 1, duration: 870, fare: 1600, seats: 27, classes: { ac_seater: true, ac_sleeper: true } },
  { num: 'DL1P Z 5540', name: 'Zingbus Sleeper', op: 'Zingbus', from: ['NDLS', 'New Delhi'], to: ['HWH', 'Howrah Junction'], dep: '16:00', arr: '18:30', offset: 1, duration: 1590, fare: 2200, seats: 20, classes: { ac_seater: true, ac_sleeper: true, luxury: true } },
];

const HOTELS = [
  ['The Claridges Residency', 'New Delhi', 'NDLS', 2.4, 4.6, 6200, true, '/images/attraction.jpg', 'Quiet rooms behind a 1950s facade, twelve minutes from the platform.', ['24h check-in', 'Breakfast', 'Airport transfer', 'Wi-Fi']],
  ['Paharganj Courtyard', 'New Delhi', 'NDLS', 0.8, 4.0, 2400, true, '/images/market.jpg', 'A leafy courtyard hotel a short walk from New Delhi station.', ['24h check-in', 'Wi-Fi', 'Luggage room']],
  ['Rail Yatri House', 'New Delhi', 'NDLS', 0.4, 3.9, 1650, true, '', 'Simple, clean rooms for a late arrival and an early departure.', ['24h check-in', 'CCTV', 'Wi-Fi']],
  ['Marine Crest', 'Mumbai', 'BCT', 1.1, 4.5, 5400, true, '/images/attraction.jpg', 'Sea-facing rooms with a 24-hour desk for overnight trains.', ['24h check-in', 'Sea view', 'Breakfast', 'Wi-Fi']],
  ['Colaba Heritage Rooms', 'Mumbai', 'BCT', 2.6, 4.3, 3800, true, '/images/market.jpg', 'A restored Irani building with tall shutters and slow ceiling fans.', ['24h check-in', 'Breakfast', 'Wi-Fi']],
  ['Saat Rasta Stay', 'Mumbai', 'BCT', 0.6, 4.1, 2200, true, '', 'Compact rooms stacked above a bakery, one lane from the station.', ['24h check-in', 'Luggage room', 'Wi-Fi']],
  ['Majestic Orchid', 'Bangalore', 'SBC', 0.5, 4.2, 2600, true, '', 'Right across from KSR Bengaluru, with an all-night kitchen.', ['24h check-in', 'Breakfast', 'Wi-Fi']],
  ['Lavelle Row', 'Bangalore', 'SBC', 3.4, 4.6, 5900, true, '/images/attraction.jpg', 'A garden hotel on a quiet road, ten minutes from the station.', ['24h check-in', 'Garden', 'Breakfast', 'Wi-Fi']],
  ['Park Central Egmore', 'Chennai', 'MAS', 1.2, 4.3, 3200, true, '/images/journey-window.jpg', 'Colonial bones, modern rooms, a short ride from Central.', ['24h check-in', 'Breakfast', 'Wi-Fi']],
  ['Marina Sands', 'Chennai', 'MAS', 3.1, 4.1, 2800, false, '', 'Bright rooms a block from the beach, check-in from 13:00.', ['Breakfast', 'Sea view', 'Wi-Fi']],
  ['Howrah Riverside', 'Kolkata', 'HWH', 0.7, 4.0, 2300, true, '', 'Older rooms with river light and a dependable 24-hour desk.', ['24h check-in', 'Luggage room', 'Wi-Fi']],
  ['Park Street Residency', 'Kolkata', 'HWH', 5.2, 4.5, 4500, true, '/images/market.jpg', 'High ceilings, a piano in the lounge, Park Street outside.', ['24h check-in', 'Breakfast', 'Wi-Fi']],
  ['Deccan Grand', 'Pune', 'PUNE', 1.0, 4.3, 2900, true, '/images/journey-window.jpg', 'A steady business hotel five minutes from Pune Junction.', ['24h check-in', 'Breakfast', 'Wi-Fi']],
  ['Hawa Mahal Haveli', 'Jaipur', 'JP', 2.8, 4.7, 3400, true, '/images/attraction.jpg', 'A pink sandstone haveli with a rooftop looking at the fort.', ['24h check-in', 'Rooftop', 'Breakfast', 'Wi-Fi']],
  ['Pink City Rooms', 'Jaipur', 'JP', 1.1, 4.2, 1900, true, '', 'Hand-painted rooms in the old city, walkable from the station.', ['24h check-in', 'Wi-Fi']],
];

const PLACES = [
  ['New Delhi', 'food', "Karim's", 'Iconic Mughlai cooking served in a courtyard near Jama Masjid since 1913.', 'Jama Masjid, Old Delhi', 4.5, 'mid', '09:00-23:00', 2.5, ['mughlai', 'non-veg', 'historic'], '/images/food.jpg'],
  ['New Delhi', 'food', 'Paranthe Wali Gali', 'A lane of stuffed parathas fried to order, best eaten standing up.', 'Chandni Chowk, Old Delhi', 4.3, 'budget', '09:00-23:00', 2.0, ['vegetarian', 'street-food', 'breakfast'], '/images/food.jpg'],
  ['New Delhi', 'attraction', 'Red Fort', 'Mughal sandstone ramparts, a UNESCO site and the sound-and-light show at dusk.', 'Netaji Subhash Marg, Old Delhi', 4.6, 'budget', '09:30-16:30', 3.0, ['historic', 'unesco', 'photography'], '/images/attraction.jpg'],
  ['New Delhi', 'attraction', 'India Gate', 'The war memorial at the end of Rajpath, best walked after sunset.', 'Rajpath, New Delhi', 4.7, 'budget', '24/7', 5.0, ['landmark', 'evening-walk', 'photography'], '/images/attraction.jpg'],
  ['New Delhi', 'shopping', 'Dilli Haat', 'Crafts from every state, plus a food court that never disappoints.', 'INA, South Delhi', 4.4, 'mid', '10:30-22:00', 8.0, ['handicrafts', 'food-court', 'souvenirs'], '/images/market.jpg'],
  ['New Delhi', 'nightlife', 'Hauz Khas Social', 'A bar over the lake with a long list of small-batch gins.', 'Hauz Khas Village', 4.2, 'mid', '12:00-01:00', 12.0, ['bar', 'lake-view', 'late-night'], '/images/market.jpg'],

  ['Mumbai', 'food', 'Bademiya', 'Late-night kebabs and rolls, eaten off a car bonnet in Colaba.', 'Tulloch Road, Colaba', 4.4, 'mid', '18:00-03:00', 2.0, ['late-night', 'kebabs', 'street-food'], '/images/food.jpg'],
  ['Mumbai', 'food', 'Cafe Mondegar', 'Irani cafe with Mario Miranda murals and a jukebox that still works.', 'Colaba Causeway', 4.3, 'mid', '07:30-23:00', 2.5, ['breakfast', 'iranian', 'art'], '/images/food.jpg'],
  ['Mumbai', 'attraction', 'Gateway of India', 'The arch on the harbour, with ferries to Elephanta leaving next door.', 'Apollo Bandar, Colaba', 4.5, 'budget', '24/7', 2.5, ['landmark', 'ferry', 'photography'], '/images/attraction.jpg'],
  ['Mumbai', 'attraction', 'Marine Drive', "The Queen's Necklace: 3.6 km of promenade and a very good sunset.", 'Marine Drive, South Mumbai', 4.7, 'budget', '24/7', 3.0, ['sunset', 'walk', 'sea-view'], '/images/attraction.jpg'],
  ['Mumbai', 'culture', 'CSMT', 'Victorian Gothic railway station, a UNESCO site that is still a station.', 'DN Road, Fort', 4.6, 'budget', '24/7', 0.5, ['unesco', 'architecture', 'heritage'], '/images/market.jpg'],
  ['Mumbai', 'nightlife', 'Aer Lounge', 'Rooftop bar on the 34th floor; go for the hour before sunset.', 'Worli, Mumbai', 4.3, 'premium', '18:00-01:30', 7.5, ['rooftop', 'cocktails', 'view'], '/images/market.jpg'],

  ['Bangalore', 'food', 'MTR', 'Legendary South Indian vegetarian cooking; the rava idli is the order.', 'Lalbagh Road', 4.5, 'mid', '06:30-22:00', 4.0, ['vegetarian', 'south-indian', 'breakfast'], '/images/food.jpg'],
  ['Bangalore', 'food', 'Toit Brewpub', "The city's most reliable microbrewery, loud in the best way.", 'Indiranagar', 4.4, 'premium', '12:00-01:00', 8.0, ['brewery', 'dinner', 'nightlife'], '/images/food.jpg'],
  ['Bangalore', 'attraction', 'Lalbagh Botanical Garden', '240 acres of glasshouse, lotus ponds and morning walkers.', 'Mavalli', 4.6, 'budget', '06:00-19:00', 5.0, ['nature', 'walk', 'photography'], '/images/attraction.jpg'],
  ['Bangalore', 'shopping', 'Commercial Street', 'Bustling street market for clothes, brass and bargain hunting.', 'Shivaji Nagar', 4.2, 'budget', '10:00-21:00', 3.0, ['shopping', 'bargain', 'street-market'], '/images/market.jpg'],

  ['Chennai', 'food', 'Murugan Idli Shop', 'Soft idlis with podi and three kinds of chutney, from 6 am.', 'T. Nagar', 4.5, 'budget', '06:00-23:00', 1.0, ['vegetarian', 'south-indian', 'breakfast'], '/images/food.jpg'],
  ['Chennai', 'food', 'Anjappar Chettinad', 'Peppery Chettinad cooking; order the mutton chukka.', 'Anna Salai', 4.4, 'mid', '12:00-23:00', 3.0, ['non-veg', 'spicy', 'chettinad'], '/images/food.jpg'],
  ['Chennai', 'attraction', 'Marina Beach', "India's longest urban beach, liveliest just after sunrise.", 'Kamarajar Salai', 4.3, 'budget', '24/7', 4.0, ['beach', 'sunrise', 'walk'], '/images/attraction.jpg'],
  ['Chennai', 'culture', 'Kapaleeshwarar Temple', 'A Dravidian temple in Mylapore with a painted gopuram.', 'Mylapore', 4.6, 'budget', '05:00-12:00,16:00-21:00', 6.0, ['temple', 'architecture', 'cultural'], '/images/attraction.jpg'],

  ['Kolkata', 'food', 'Peter Cat', 'Park Street institution; the chelo kebab comes with a fried egg on top.', 'Park Street', 4.5, 'mid', '12:00-23:00', 3.0, ['kebab', 'continental', 'historic'], '/images/food.jpg'],
  ['Kolkata', 'food', "Kewpie's Kitchen", 'Home-style Bengali cooking in a narrow Elgin Road room.', 'Elgin Road', 4.6, 'mid', '12:00-22:00', 4.0, ['bengali', 'vegetarian', 'home-style'], '/images/food.jpg'],
  ['Kolkata', 'culture', 'Victoria Memorial', 'White marble museum and gardens; the evening light is the reason.', "Queen's Way", 4.7, 'budget', '10:00-17:00', 4.0, ['museum', 'architecture', 'gardens'], '/images/attraction.jpg'],
  ['Kolkata', 'shopping', 'College Street', "The world's largest second-hand book market, and a lot of chai.", 'College Street', 4.5, 'budget', '10:00-20:00', 2.0, ['books', 'cafe', 'bargain'], '/images/market.jpg'],

  ['Pune', 'food', 'Vaishali', 'FC Road institution for misal, dosa and a queue that moves fast.', 'Fergusson College Road', 4.5, 'budget', '07:00-22:30', 3.0, ['vegetarian', 'south-indian', 'breakfast'], '/images/food.jpg'],
  ['Pune', 'attraction', 'Shaniwar Wada', 'The Peshwa fort gate, best at the evening light show.', 'Shaniwar Peth', 4.4, 'budget', '08:00-18:30', 2.0, ['historic', 'fort', 'light-show'], '/images/attraction.jpg'],
  ['Pune', 'culture', 'Dagdusheth Ganpati', 'A gold-adorned Ganesh temple at the centre of the old city.', 'Budhwar Peth', 4.7, 'budget', '06:00-23:00', 2.5, ['temple', 'cultural', 'evening-aarti'], '/images/attraction.jpg'],

  ['Jaipur', 'food', 'Rawat Mishthan Bhandar', 'Pyaaz kachori and lassi, the correct first stop after a morning train.', 'Station Road', 4.6, 'budget', '06:00-22:00', 0.8, ['street-food', 'vegetarian', 'sweets'], '/images/food.jpg'],
  ['Jaipur', 'attraction', 'Hawa Mahal', 'Five storeys of pink lattice windows, best photographed from the cafe opposite.', 'Badi Choupad', 4.6, 'budget', '09:00-16:30', 2.5, ['historic', 'photography', 'landmark'], '/images/attraction.jpg'],
  ['Jaipur', 'shopping', 'Johari Bazaar', 'Gemstone shops, block-printed cloth and a lot of noise.', 'Johari Bazaar Road', 4.4, 'mid', '10:00-20:00', 3.0, ['jewellery', 'textiles', 'bargain'], '/images/market.jpg'],
];

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const atTime = (base, hhmm, dayOffset = 0) => {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(h, m, 0, 0);
  return d;
};

const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

/** One insert loop for both modes: a row supplies `op`/`opCode` only when it differs. */
async function insertSchedules(base, rows, { transportType, operatorName, operatorCode, amenities }) {
  const ids = [];
  for (const s of rows) {
    const result = await pg.query(
      `INSERT INTO transport_schedules
       (transport_type, operator_name, operator_code, vehicle_number, vehicle_name,
        origin_code, origin_name, destination_code, destination_name,
        departure_time, arrival_time, duration_minutes, days_of_operation,
        class_types, base_fare, available_seats, amenities)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING id`,
      [
        transportType,
        s.op || operatorName,
        s.opCode || s.op || operatorCode,
        s.num,
        s.name,
        s.from[0],
        s.from[1],
        s.to[0],
        s.to[1],
        atTime(base, s.dep, 0),
        atTime(base, s.arr, s.offset),
        s.duration,
        ALL_DAYS,
        JSON.stringify(s.classes),
        s.fare,
        s.seats,
        JSON.stringify(amenities),
      ]
    );
    ids.push(result.rows[0].id);
  }
  return { inserted: ids.length, ids };
}

async function seedSchedules(base) {
  const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM transport_schedules');
  if (rows[0].count > 0) return { inserted: 0, skipped: true };
  return insertSchedules(base, SCHEDULES, {
    transportType: 'train',
    operatorName: 'Indian Railways',
    operatorCode: 'IR',
    amenities: ['Pantry car', 'Bedroll', 'Charging points', 'CCTV'],
  });
}

/*
  Buses are matched on vehicle number, so adding a corridor here reaches an
  already-seeded database on the next boot without duplicating what exists.
*/
async function seedBusSchedules(base) {
  const { rows } = await pg.query(
    "SELECT vehicle_number FROM transport_schedules WHERE transport_type = 'bus'"
  );
  const seen = new Set(rows.map((row) => row.vehicle_number));
  const missing = BUS_SCHEDULES.filter((bus) => !seen.has(bus.num));
  if (!missing.length) return { inserted: 0, skipped: true };

  return insertSchedules(base, missing, {
    transportType: 'bus',
    operatorName: 'Coach operator',
    operatorCode: 'BUS',
    amenities: ['Charging points', 'Water bottle', 'Blanket', 'Live tracking'],
  });
}

async function seedHotels() {
  const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM hotel_suggestions');
  if (rows[0].count > 0) return { inserted: 0, skipped: true };

  const ids = {};
  for (const [name, city, stationCode, distanceKm, rating, price, late, image, description, amenities] of HOTELS) {
    const result = await pg.query(
      `INSERT INTO hotel_suggestions
       (name, address, city, station_code, distance_km, rating, price_per_night,
        amenities, images, check_in_time, check_out_time, accepts_late_arrival, description, room_types)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'13:00','11:00',$10,$11,$12)
       RETURNING id`,
      [
        name,
        `${name}, ${city}`,
        city,
        stationCode,
        distanceKm,
        rating,
        price,
        JSON.stringify(amenities),
        JSON.stringify(image ? [image] : []),
        late,
        description,
        JSON.stringify(ROOM_TYPES),
      ]
    );
    ids[name] = String(result.rows[0].id);
  }
  return { inserted: Object.keys(ids).length, ids };
}

async function seedPlaces() {
  const { rows } = await pg.query('SELECT COUNT(*)::int AS count FROM local_recommendations');
  if (rows[0].count > 0) return { inserted: 0, skipped: true };

  for (const p of PLACES) {
    await pg.query(
      `INSERT INTO local_recommendations
       (destination, category, name, description, address, rating, price_level,
        opening_hours, distance_from_station, tags, image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      p
    );
  }
  return { inserted: PLACES.length };
}

async function seedDemoUser() {
  const email = 'demo@journeyplay.com';
  const existing = await pg.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
  if (existing.rows.length) return existing.rows[0];

  const passwordHash = await bcrypt.hash('journeyplay', 10);
  const { rows } = await pg.query(
    `INSERT INTO users (name, email, phone, password_hash, role, is_verified)
     VALUES ('Aarav Sharma',$1,'+919876543210',$2,'traveler',TRUE) RETURNING *`,
    [email, passwordHash]
  );
  return rows[0];
}

async function seedDemoTrips(user, scheduleIds) {
  const existing = await pg.query('SELECT COUNT(*)::int AS count FROM travel_bookings WHERE user_id = $1', [user.id]);
  if (existing.rows[0].count > 0) return { created: 0 };

  const base = startOfToday();
  const today = new Date().toISOString().slice(0, 10);
  const upcomingDate = addDays(base, 3).toISOString().slice(0, 10);
  const pastDate = addDays(base, -12).toISOString().slice(0, 10);
  const olderDate = addDays(base, -40).toISOString().slice(0, 10);

  // Rajdhani, 2AC, two adults: 1450 * 2.5 * 2 adults + 5% + 50
  const fare = {
    baseFare: 7250,
    taxes: 363,
    serviceFee: 50,
    totalAmount: 7663,
    breakdown: [
      { passenger: 'Aarav Sharma', age: 32, category: 'adult', fare: 3625 },
      { passenger: 'Meera Sharma', age: 30, category: 'adult', fare: 3625 },
    ],
  };

  const upcoming = await pg.query(
    `INSERT INTO travel_bookings
     (user_id, schedule_id, journey_date, class_type, passengers, contact_phone, contact_email,
      cab_consent, cab_pickup_location, cab_drop_location, total_amount, fare, status, payment_status, pnr)
     VALUES ($1,$2,$3,'2ac',$4,'+919876543210','demo@journeyplay.com',TRUE,
             'Mumbai Central (BCT)','Marine Crest, Mumbai',7663,$5,'confirmed','paid','JP4K2M9')
     RETURNING *`,
    [
      user.id,
      scheduleIds[0],
      upcomingDate,
      JSON.stringify([
        { name: 'Aarav Sharma', age: 32, gender: 'male', seatPreference: 'window' },
        { name: 'Meera Sharma', age: 30, gender: 'female', seatPreference: 'aisle' },
      ]),
      JSON.stringify(fare),
    ]
  );
  const booking = upcoming.rows[0];

  const hotelRows = await pg.query("SELECT * FROM hotel_suggestions WHERE name = 'Marine Crest' LIMIT 1");
  const hotel = hotelRows.rows[0];
  if (hotel) {
    const roomType = ROOM_TYPES[1];
    const checkIn = addDays(new Date(`${upcomingDate}T00:00:00`), 1).toISOString().slice(0, 10);
    const checkOut = addDays(new Date(`${upcomingDate}T00:00:00`), 3).toISOString().slice(0, 10);
    const total = Math.round(Number(hotel.price_per_night) * roomType.priceMultiplier * 2);

    const hotelBooking = await pg.query(
      `INSERT INTO hotel_bookings
       (travel_booking_id, user_id, hotel_id, hotel_name, hotel_snapshot, room_type,
        check_in_date, check_out_date, guests, rooms, nights, total_amount,
        contact_phone, contact_email, reference, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,2,1,2,$9,'+919876543210','demo@journeyplay.com','HTL-DEMO-8842','confirmed')
       RETURNING id`,
      [
        booking.id,
        user.id,
        hotel.id,
        hotel.name,
        JSON.stringify({
          id: String(hotel.id),
          name: hotel.name,
          address: hotel.address,
          city: hotel.city,
          stationCode: hotel.station_code,
          distanceKm: Number(hotel.distance_km),
          rating: Number(hotel.rating),
          pricePerNight: Number(hotel.price_per_night),
          amenities: hotel.amenities,
          images: hotel.images,
          checkInTime: hotel.check_in_time,
          checkOutTime: hotel.check_out_time,
          acceptsLateArrival: hotel.accepts_late_arrival,
          description: hotel.description,
          roomTypes: hotel.room_types,
        }),
        JSON.stringify(roomType),
        checkIn,
        checkOut,
        total,
      ]
    );

    await pg.query(
      `INSERT INTO ott_bundles
       (travel_booking_id, user_id, bundle_type, content_pack, duration_minutes, price, status)
       VALUES ($1,$2,'4hr','thrillers',240,89,'pending')`,
      [booking.id, user.id]
    );

    const arrival = atTime(new Date(`${upcomingDate}T00:00:00`), '08:35', 1);
    const cab = await pg.query(
      `INSERT INTO cab_bookings
       (travel_booking_id, user_id, status, pickup_location, drop_location, pickup_time,
        estimated_fare, provider, fare_estimate, consent_given_at)
       VALUES ($1,$2,'consented','Mumbai Central (BCT)',$3,$4,340,'uber',$5,NOW())
       RETURNING id`,
      [
        booking.id,
        user.id,
        `${hotel.name}, ${hotel.address}`,
        arrival,
        JSON.stringify({ distanceKm: 9, baseFare: 288, surgeMultiplier: 1.18, estimatedFare: 340, provider: 'uber', currency: 'INR' }),
      ]
    );

    await pg.query(
      'UPDATE travel_bookings SET hotel_booking_id = $1, cab_booking_id = $2 WHERE id = $3',
      [hotelBooking.rows[0].id, cab.rows[0].id, booking.id]
    );
  }

  // A finished Bengaluru → Chennai trip
  await pg.query(
    `INSERT INTO travel_bookings
     (user_id, schedule_id, journey_date, class_type, passengers, contact_phone, contact_email,
      total_amount, fare, status, payment_status, pnr, created_at)
     VALUES ($1,$2,$3,'3ac',$4,'+919876543210','demo@journeyplay.com',1388,$5,'completed','paid','JP8T1Q4', NOW() - INTERVAL '20 days')`,
    [
      user.id,
      scheduleIds[7],
      pastDate,
      JSON.stringify([{ name: 'Aarav Sharma', age: 32, gender: 'male', seatPreference: 'any' }]),
      JSON.stringify({
        baseFare: 1152,
        taxes: 58,
        serviceFee: 50,
        totalAmount: 1388,
        breakdown: [{ passenger: 'Aarav Sharma', age: 32, category: 'adult', fare: 1152 }],
      }),
    ]
  );

  // An older Delhi → Jaipur day trip
  await travel_placeholder(user, scheduleIds[5], olderDate);

  return { created: 3, booking: String(booking.id), today };
}

async function travel_placeholder(user, scheduleId, date) {
  await pg.query(
    `INSERT INTO travel_bookings
     (user_id, schedule_id, journey_date, class_type, passengers, contact_phone, contact_email,
      total_amount, fare, status, payment_status, pnr, created_at)
     VALUES ($1,$2,$3,'chair_car',$4,'+919876543210','demo@journeyplay.com',626,$5,'completed','paid','JP2R7L5', NOW() - INTERVAL '45 days')`,
    [
      user.id,
      scheduleId,
      date,
      JSON.stringify([{ name: 'Aarav Sharma', age: 32, gender: 'male', seatPreference: 'any' }]),
      JSON.stringify({
        baseFare: 576,
        taxes: 29,
        serviceFee: 50,
        totalAmount: 655,
        breakdown: [{ passenger: 'Aarav Sharma', age: 32, category: 'adult', fare: 576 }],
      }),
    ]
  );
}

/** Mongo catalogue is upserted by videoId so edits here reach the collection. */
async function seedVideos() {
  if (!mongo.isConnected()) return { upserted: 0, updated: 0, skipped: true };

  const result = await Video.bulkWrite(
    VIDEO_CATALOG.map((video) => ({
      updateOne: { filter: { videoId: video.videoId }, update: { $set: video }, upsert: true },
    })),
    { ordered: false }
  );

  return {
    upserted: result.upsertedCount || 0,
    updated: result.modifiedCount || 0,
    total: VIDEO_CATALOG.length,
  };
}

async function seed({ quiet = false } = {}) {
  const base = startOfToday();
  const report = {};

  report.schedules = await seedSchedules(base);
  report.buses = await seedBusSchedules(base);
  report.hotels = await seedHotels();
  report.places = await seedPlaces();
  report.videos = await seedVideos();

  const user = await seedDemoUser();
  const scheduleIds = report.schedules.ids
    ? report.schedules.ids
    : (await pg.query('SELECT id FROM transport_schedules ORDER BY id')).rows.map((r) => r.id);

  report.trips = await seedDemoTrips(user, scheduleIds);
  report.demoUser = user.email;

  if (!quiet) console.log('[seed]', JSON.stringify(report, null, 2));
  return report;
}

if (require.main === module) {
  (async () => {
    const db = require('../src/config/db.postgres');
    await db.initializeSchema();
    try {
      await mongo.connect();
    } catch (error) {
      console.warn('[mongo] not connected:', error.message);
    }
    await seed();
    await db.close();
    if (mongo.isConnected()) await mongo.disconnect();
  })().catch((error) => {
    console.error('[seed] failed:', error);
    process.exit(1);
  });
}

module.exports = { seed };
