const { z } = require('zod');

const searchSchema = z.object({
  query: z.object({
    origin: z.string().min(1, 'Origin is required'),
    destination: z.string().min(1, 'Destination is required'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    passengers: z.coerce.number().int().min(1).max(8).default(1),
    transportType: z.enum(['train', 'bus', 'flight']).default('train'),
  }),
});

/**
  HTML forms send "" for a field left blank; for optional fields that means
  "not provided", so collapse it to undefined instead of failing the enum.
*/
const optionalField = (schema) =>
  z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    schema
  );

const passengerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  age: z.coerce.number().int().min(1).max(120),
  gender: z.enum(['male', 'female', 'other']),
  idType: optionalField(z.enum(['aadhaar', 'pan', 'passport', 'voter_id']).optional()),
  idNumber: optionalField(z.string().optional()),
  seatPreference: optionalField(z.enum(['window', 'aisle', 'any']).default('any')),
});

const bookSchema = z.object({
  body: z.object({
    // Schedule ids are bigserial values: reject anything else here so a bad id
    // is a 400 rather than a Postgres cast error (and a 500) further down.
    scheduleId: z
      .string()
      .min(1, 'Schedule ID is required')
      .regex(/^\d{1,18}$/, 'Schedule ID must be numeric'),
    journeyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Journey date must be YYYY-MM-DD').optional(),
    classType: z.enum([
      'sleeper',
      '3ac',
      '2ac',
      '1ac',
      'chair_car',
      'executive',
      'economy',
      'business',
      'first',
      // bus seat classes
      'seater',
      'ac_seater',
      'ac_sleeper',
      'luxury',
    ]),
    passengers: z.array(passengerSchema).min(1, 'At least one passenger required'),
    contactPhone: z.string().min(10, 'Valid phone required'),
    contactEmail: z.string().email('Valid email required'),
    cabConsent: z.boolean().default(false),
    cabPickupLocation: z.string().optional(),
    cabDropLocation: z.string().optional(),
  }),
});

const ottBundleSchema = z.object({
  body: z.object({
    bundleId: z.string().min(1),
    startAt: z.string().datetime().optional(),
  }),
});

const cabConsentSchema = z.object({
  body: z.object({
    travelBookingId: z.string().min(1, 'Travel booking ID is required'),
    consent: z.boolean(),
    pickupLocation: z.string().optional(),
    dropLocation: z.string().optional(),
    pickupTime: z.string().datetime().optional(),
    provider: z.enum(['uber', 'ola', 'rapido']).optional(),
  }),
});

const reviewSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1),
    paymentMethodId: z.string().min(1),
  }),
});

const hotelSuggestSchema = z.object({
  query: z.object({
    stationCode: z.string().optional(),
    airportCode: z.string().optional(),
    arrivalTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be HH:MM format'),
    checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    guests: z.coerce.number().int().min(1).max(4).default(1),
    rooms: z.coerce.number().int().min(1).max(2).default(1),
    maxPrice: z.coerce.number().optional(),
  }),
});

const localGuideSchema = z.object({
  query: z.object({
    destination: z.string().min(1),
    categories: z.array(z.enum(['food', 'attraction', 'shopping', 'culture', 'nightlife'])).optional(),
    budget: z.enum(['budget', 'mid', 'premium']).optional(),
    tags: z.array(z.string()).optional(),
  }),
});

const cabConfirmSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1),
    confirm: z.boolean(),
  }),
});

module.exports = {
  searchSchema,
  passengerSchema,
  bookSchema,
  ottBundleSchema,
  cabConsentSchema,
  reviewSchema,
  hotelSuggestSchema,
  localGuideSchema,
  cabConfirmSchema,
};