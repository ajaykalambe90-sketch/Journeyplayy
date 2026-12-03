// override: some hosts inject PORT=0 into child processes; the project's .env wins.
require('dotenv').config({ override: true });

module.exports = {
  // Server
  port: process.env.PORT || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // PostgreSQL (Auth + Travel)
  postgres: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'journeyplay',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    ssl: process.env.DB_SSL === 'true',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },

  // MongoDB (Streaming)
  mongo: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/journeyplay-streaming',
    options: {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    },
  },

  // JWT (Shared)
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRY || '7d',
    refreshExpiresIn: '30d',
  },

  // Razorpay (Shared)
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
  },

  // Partner APIs
  partners: {
    uber: {
      clientId: process.env.UBER_CLIENT_ID,
      clientSecret: process.env.UBER_CLIENT_SECRET,
    },
    ola: {
      apiKey: process.env.OLA_API_KEY,
    },
    hotel: {
      apiKey: process.env.HOTEL_PARTNER_API_KEY,
      baseUrl: process.env.HOTEL_PARTNER_BASE_URL || 'https://api.hotelpartner.com',
    },
  },

  // Notifications
  notifications: {
    sendgrid: {
      apiKey: process.env.SENDGRID_API_KEY,
      fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@journeyplay.com',
    },
    twilio: {
      accountSid: process.env.TWILIO_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      fromNumber: process.env.TWILIO_FROM_NUMBER,
    },
    firebase: {
      serverKey: process.env.FIREBASE_SERVER_KEY,
    },
  },

  // Redis (Queue/Sessions)
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  },
};