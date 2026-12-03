/* Shared vocabulary. Mirrors backend-unified/src/modules/travel/travel.schemas.js */

export const STATIONS = [
  { code: 'NDLS', name: 'New Delhi', city: 'New Delhi' },
  { code: 'BCT', name: 'Mumbai Central', city: 'Mumbai' },
  { code: 'SBC', name: 'KSR Bengaluru', city: 'Bangalore' },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata' },
  { code: 'PUNE', name: 'Pune Junction', city: 'Pune' },
  { code: 'JP', name: 'Jaipur Junction', city: 'Jaipur' },
]

export const stationByCode = (code) => STATIONS.find((s) => s.code === code)
export const stationByName = (name) =>
  STATIONS.find((s) => s.name.toLowerCase() === String(name).toLowerCase())

/** The two ways to travel the same corridor. */
export const TRANSPORT_TYPES = [
  { value: 'train', label: 'Train', noun: 'train', plural: 'trains' },
  { value: 'bus', label: 'Bus', noun: 'bus', plural: 'buses' },
]

export const transportNoun = (type, plural = false) => {
  const entry = TRANSPORT_TYPES.find((t) => t.value === type) ?? TRANSPORT_TYPES[0]
  return plural ? entry.plural : entry.noun
}

/** classType values must match bookSchema exactly. */
export const CLASS_TYPES = [
  { value: 'sleeper', label: 'Sleeper', multiplier: 1, blurb: 'Three-tier bunks, curtains, best value' },
  { value: '3ac', label: '3AC', multiplier: 1.8, blurb: 'Air-conditioned, bedroll included' },
  { value: '2ac', label: '2AC', multiplier: 2.5, blurb: 'Two-tier berths, more privacy' },
  { value: '1ac', label: '1AC', multiplier: 4, blurb: 'Private cabin with a door' },
  { value: 'chair_car', label: 'Chair Car', multiplier: 1.2, blurb: 'Reclining seat, day journeys' },
  { value: 'executive', label: 'Executive Chair', multiplier: 2, blurb: 'Wider seat, quieter coach' },
  { value: 'economy', label: 'Economy', multiplier: 1, blurb: 'Standard seat' },
  { value: 'business', label: 'Business', multiplier: 2.2, blurb: 'Extra legroom' },
  { value: 'first', label: 'First Class', multiplier: 3.5, blurb: 'Premium cabin' },
  { value: 'seater', label: 'Seater', multiplier: 1, blurb: 'Reclining seat, window or aisle' },
  { value: 'ac_seater', label: 'AC Seater', multiplier: 1.6, blurb: 'Air-conditioned coach with charging points' },
  { value: 'ac_sleeper', label: 'AC Sleeper', multiplier: 2.1, blurb: 'Flat berths for overnight runs' },
  { value: 'luxury', label: 'Luxury Sleeper', multiplier: 3, blurb: 'Private berth, blanket and bottled water' },
]

export const classLabel = (value) =>
  CLASS_TYPES.find((c) => c.value === value)?.label ?? value

/* OTT bundles — copy of OTT_BUNDLE_CONFIG in ottBundle.service.js */
export const OTT_BUNDLES = [
  {
    bundleType: '2hr',
    name: '2 Hour Journey Pack',
    durationMinutes: 120,
    price: 49,
    blurb: 'A film and a couple of episodes. Lands exactly with your coffee.',
  },
  {
    bundleType: '4hr',
    name: '4 Hour Journey Pack',
    durationMinutes: 240,
    price: 89,
    blurb: 'A double feature or half a season. Our most-picked pack.',
  },
  {
    bundleType: '8hr',
    name: '8 Hour Journey Pack',
    durationMinutes: 480,
    price: 149,
    blurb: 'Overnight legs, long halts, and one very good thriller.',
  },
  {
    bundleType: 'full_trip',
    name: 'Full Trip Access',
    durationMinutes: 0,
    price: 199,
    blurb: 'Everything, from platform to platform, plus two hours of buffer.',
  },
]

export const CONTENT_PACKS = [
  { id: 'travel_docs', name: 'Travel Documentaries', description: 'Explore destinations, cultures, journeys' },
  { id: 'comedies', name: 'Light Comedies', description: 'Fun, relaxed viewing for travel' },
  { id: 'kids', name: 'Kids & Family', description: 'Child-friendly content for family trips' },
  { id: 'thrillers', name: 'Thrillers & Mystery', description: 'Engaging stories for long journeys' },
  { id: 'mixed', name: 'Mixed Selection', description: 'Curated variety for any mood' },
]

export const bundleLabel = (type) =>
  OTT_BUNDLES.find((b) => b.bundleType === type)?.name ?? type

export const contentPackLabel = (id) =>
  CONTENT_PACKS.find((p) => p.id === id)?.name ?? id

/** Recommendation categories must match localGuideSchema. */
export const CATEGORIES = [
  { value: 'food', label: 'Food & drink' },
  { value: 'attraction', label: 'Attractions' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'culture', label: 'Culture' },
  { value: 'nightlife', label: 'Nightlife' },
]

export const categoryLabel = (value) =>
  CATEGORIES.find((c) => c.value === value)?.label ?? value

export const PRICE_LEVELS = [
  { value: 'budget', label: 'Budget' },
  { value: 'mid', label: 'Mid-range' },
  { value: 'premium', label: 'Premium' },
]

export const priceLevelGlyph = (level) =>
  level === 'budget' ? '₹' : level === 'premium' ? '₹₹₹' : '₹₹'

export const CAB_PROVIDERS = [
  { value: 'uber', label: 'Uber', perKm: 12 },
  { value: 'ola', label: 'Ola', perKm: 10 },
  { value: 'rapido', label: 'Rapido', perKm: 8 },
]

export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
]

export const ID_TYPES = [
  { value: 'aadhaar', label: 'Aadhaar' },
  { value: 'pan', label: 'PAN' },
  { value: 'passport', label: 'Passport' },
  { value: 'voter_id', label: 'Voter ID' },
]

export const SEAT_PREFERENCES = [
  { value: 'any', label: 'No preference' },
  { value: 'window', label: 'Window' },
  { value: 'aisle', label: 'Aisle' },
]

export const MAX_PASSENGERS = 8

/** Step labels used by StepProgress. */
export const BOOKING_STEPS = [
  { key: 'search', label: 'Search' },
  { key: 'train', label: 'Train' },
  { key: 'passengers', label: 'Passengers' },
  { key: 'extras', label: 'Extras' },
  { key: 'review', label: 'Review' },
  { key: 'payment', label: 'Payment' },
]

export const TRIP_TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'train', label: 'Train' },
  { key: 'hotel', label: 'Hotel' },
  { key: 'entertainment', label: 'Entertainment' },
  { key: 'transport', label: 'Transport' },
  { key: 'discover', label: 'Discover' },
]
