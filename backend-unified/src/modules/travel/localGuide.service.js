const { localRecommendations } = require('./travel.repositories');
const { AppError } = require('../../shared/middleware/errorHandler');

async function getRecommendations({ destination, categories, budget, tags, limit = 20 }) {
  if (!destination) {
    throw new AppError('Destination required', 400, 'MISSING_DESTINATION');
  }

  const recommendations = await localRecommendations.findByDestination(destination, {
    categories,
    budget,
    tags,
    limit,
  });

  // Group by category for easier UI rendering
  const grouped = recommendations.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {});

  return {
    destination,
    total: recommendations.length,
    grouped,
    all: recommendations,
  };
}

async function getRecommendationsForBooking(bookingId, userId) {
  const bookings = require('./travel.repositories').bookings;
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
  }
  if (booking.userId !== userId) {
    throw new AppError('Unauthorized', 403, 'UNAUTHORIZED');
  }

  const schedule = await require('./train.service').getTrainDetails(booking.scheduleId);
  const destination = schedule.destinationName;

  return getRecommendations({ destination, limit: 30 });
}

async function createRecommendation(data) {
  return localRecommendations.create(data);
}

async function seedDefaultRecommendations() {
  const defaults = [
    // Delhi
    { destination: 'New Delhi', category: 'food', name: 'Karim\'s', description: 'Iconic Mughlai cuisine near Jama Masjid', address: 'Jama Masjid, Old Delhi', rating: 4.5, priceLevel: 'mid', openingHours: '9:00-23:00', distanceFromStation: 2.5, tags: ['mughlai', 'non-veg', 'historic'], imageUrl: '' },
    { destination: 'New Delhi', category: 'food', name: 'Paranthe Wali Gali', description: 'Famous stuffed parathas in Chandni Chowk', address: 'Chandni Chowk, Old Delhi', rating: 4.3, priceLevel: 'budget', openingHours: '9:00-23:00', distanceFromStation: 2.0, tags: ['vegetarian', 'street-food', 'breakfast'], imageUrl: '' },
    { destination: 'New Delhi', category: 'attraction', name: 'Red Fort', description: 'Historic Mughal fort and UNESCO site', address: 'Netaji Subhash Marg, Old Delhi', rating: 4.6, priceLevel: 'budget', openingHours: '9:30-16:30', distanceFromStation: 3.0, tags: ['historic', 'unesco', 'photography'], imageUrl: '' },
    { destination: 'New Delhi', category: 'attraction', name: 'India Gate', description: 'War memorial and iconic landmark', address: 'Rajpath, New Delhi', rating: 4.7, priceLevel: 'budget', openingHours: '24/7', distanceFromStation: 5.0, tags: ['landmark', 'evening-walk', 'photography'], imageUrl: '' },
    { destination: 'New Delhi', category: 'shopping', name: 'Dilli Haat', description: 'Crafts bazaar with food stalls from all states', address: 'INA, South Delhi', rating: 4.4, priceLevel: 'mid', openingHours: '10:30-22:00', distanceFromStation: 8.0, tags: ['handicrafts', 'food-court', 'souvenirs'], imageUrl: '' },

    // Mumbai
    { destination: 'Mumbai', category: 'food', name: 'Bademiya', description: 'Late-night kebabs and rolls near Colaba', address: 'Tulloch Road, Colaba', rating: 4.4, priceLevel: 'mid', openingHours: '18:00-3:00', distanceFromStation: 2.0, tags: ['late-night', 'kebabs', 'street-food'], imageUrl: '' },
    { destination: 'Mumbai', category: 'food', name: 'Cafe Mondegar', description: 'Iconic Irani cafe with Mario Miranda art', address: 'Colaba Causeway', rating: 4.3, priceLevel: 'mid', openingHours: '7:30-23:00', distanceFromStation: 2.5, tags: ['breakfast', 'iranian', 'art'], imageUrl: '' },
    { destination: 'Mumbai', category: 'attraction', name: 'Gateway of India', description: 'Historic arch monument overlooking Arabian Sea', address: 'Apollo Bandar, Colaba', rating: 4.5, priceLevel: 'budget', openingHours: '24/7', distanceFromStation: 2.5, tags: ['landmark', 'ferry', 'photography'], imageUrl: '' },
    { destination: 'Mumbai', category: 'attraction', name: 'Marine Drive', description: 'Queen\'s Necklace - 3.6km promenade', address: 'Marine Drive, South Mumbai', rating: 4.7, priceLevel: 'budget', openingHours: '24/7', distanceFromStation: 3.0, tags: ['sunset', 'walk', 'sea-view'], imageUrl: '' },
    { destination: 'Mumbai', category: 'culture', name: 'Chhatrapati Shivaji Maharaj Terminus', description: 'UNESCO Victorian Gothic railway station', address: 'DN Road, Fort', rating: 4.6, priceLevel: 'budget', openingHours: '24/7', distanceFromStation: 0.5, tags: ['unesco', 'architecture', 'heritage'], imageUrl: '' },

    // Bangalore
    { destination: 'Bangalore', category: 'food', name: 'MTR', description: 'Legendary South Indian vegetarian restaurant', address: 'Lalbagh Road', rating: 4.5, priceLevel: 'mid', openingHours: '6:30-22:00', distanceFromStation: 4.0, tags: ['vegetarian', 'south-indian', 'breakfast'], imageUrl: '' },
    { destination: 'Bangalore', category: 'food', name: 'Toit Brewpub', description: 'Popular microbrewery with great food', address: 'Indiranagar', rating: 4.4, priceLevel: 'premium', openingHours: '12:00-1:00', distanceFromStation: 8.0, tags: ['brewery', 'dinner', 'nightlife'], imageUrl: '' },
    { destination: 'Bangalore', category: 'attraction', name: 'Lalbagh Botanical Garden', description: '240-acre garden with glass house', address: 'Mavalli', rating: 4.6, priceLevel: 'budget', openingHours: '6:00-19:00', distanceFromStation: 5.0, tags: ['nature', 'walk', 'photography'], imageUrl: '' },
    { destination: 'Bangalore', category: 'shopping', name: 'Commercial Street', description: 'Bustling street market for clothes, accessories', address: 'Commercial Street, Shivaji Nagar', rating: 4.2, priceLevel: 'budget', openingHours: '10:00-21:00', distanceFromStation: 3.0, tags: ['shopping', 'bargain', 'street-market'], imageUrl: '' },

    // Chennai
    { destination: 'Chennai', category: 'food', name: 'Murugan Idli Shop', description: 'Famous for soft idlis and podi', address: 'Multiple locations', rating: 4.5, priceLevel: 'budget', openingHours: '6:00-23:00', distanceFromStation: 1.0, tags: ['vegetarian', 'south-indian', 'breakfast'], imageUrl: '' },
    { destination: 'Chennai', category: 'food', name: 'Anjappar Chettinad', description: 'Authentic Chettinad cuisine', address: 'Multiple locations', rating: 4.4, priceLevel: 'mid', openingHours: '12:00-23:00', distanceFromStation: 3.0, tags: ['non-veg', 'spicy', 'chettinad'], imageUrl: '' },
    { destination: 'Chennai', category: 'attraction', name: 'Marina Beach', description: 'India\'s longest urban beach', address: 'Kamarajar Salai', rating: 4.3, priceLevel: 'budget', openingHours: '24/7', distanceFromStation: 4.0, tags: ['beach', 'sunrise', 'walk'], imageUrl: '' },
    { destination: 'Chennai', category: 'culture', name: 'Kapaleeshwarar Temple', description: 'Ancient Dravidian temple in Mylapore', address: 'Mylapore', rating: 4.6, priceLevel: 'budget', openingHours: '5:00-12:00, 16:00-21:00', distanceFromStation: 6.0, tags: ['temple', 'architecture', 'cultural'], imageUrl: '' },

    // Kolkata
    { destination: 'Kolkata', category: 'food', name: 'Peter Cat', description: 'Famous for chelo kebab', address: 'Park Street', rating: 4.5, priceLevel: 'mid', openingHours: '12:00-23:00', distanceFromStation: 3.0, tags: ['kebab', 'continental', 'historic'], imageUrl: '' },
    { destination: 'Kolkata', category: 'food', name: 'Kewpie\'s Kitchen', description: 'Authentic Bengali home-style cooking', address: 'Elgin Road', rating: 4.6, priceLevel: 'mid', openingHours: '12:00-22:00', distanceFromStation: 4.0, tags: ['bengali', 'vegetarian', 'home-style'], imageUrl: '' },
    { destination: 'Kolkata', category: 'attraction', name: 'Victoria Memorial', description: 'Marble museum and gardens', address: 'Queen\'s Way', rating: 4.7, priceLevel: 'budget', openingHours: '10:00-17:00', distanceFromStation: 4.0, tags: ['museum', 'architecture', 'gardens'], imageUrl: '' },
    { destination: 'Kolkata', category: 'culture', name: 'College Street', description: 'World\'s largest second-hand book market', address: 'College Street', rating: 4.5, priceLevel: 'budget', openingHours: '10:00-20:00', distanceFromStation: 2.0, tags: ['books', 'intellectual', 'cafe'], imageUrl: '' },
  ];

  const results = [];
  for (const item of defaults) {
    try {
      const created = await createRecommendation(item);
      results.push(created);
    } catch (e) {
      // Skip if already exists
    }
  }
  return results;
}

module.exports = {
  getRecommendations,
  getRecommendationsForBooking,
  createRecommendation,
  seedDefaultRecommendations,
};