const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { errorHandler, notFoundHandler } = require('./shared/middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const trainRoutes = require('./modules/travel/train.routes');
const bookingRoutes = require('./modules/travel/booking.routes');
const hotelRoutes = require('./modules/travel/hotel.routes');
const cabRoutes = require('./modules/travel/cab.routes');
const ottRoutes = require('./modules/travel/ott.routes');
const localGuideRoutes = require('./modules/travel/localGuide.routes');

const app = express();

const isDevLoopback = (origin) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin/no-Origin requests (curl, Vite proxy) always pass.
      if (!origin) return callback(null, true);
      if (origin === env.cors.origin) return callback(null, true);
      if (env.nodeEnv === 'development' && isDevLoopback(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

if (env.nodeEnv === 'development') {
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
  });
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'journeyplay-backend', env: env.nodeEnv });
});

app.use('/api/auth', authRoutes);
app.use('/api/trains', trainRoutes);
app.use('/api/travel-bookings', bookingRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/cabs', cabRoutes);
app.use('/api/ott', ottRoutes);
app.use('/api/local-guide', localGuideRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
