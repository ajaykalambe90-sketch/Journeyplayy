/*
  Development catalogue for the micro-OTT shelves. `scripts/seed.js` upserts
  these documents by videoId, so editing an entry here updates the collection on
  the next boot. Titles and artwork are placeholders; `streamUrl` points at where
  real HLS renditions would be mounted and no player is wired up yet.
*/

const thumb = '/images/journey-window.jpg';

const VIDEO_CATALOG = [
  // travel_docs
  { videoId: 'konkan-coast-by-rail', title: 'The Konkan Coast by Rail', description: 'A slow run down the Konkan line, filmed from the door of a sleeper car.', packId: 'travel_docs', genres: ['travel', 'railways'], durationMinutes: 48, languages: ['English', 'Hindi'], year: 2024, rating: 4.6, thumbnailUrl: thumb, streamUrl: '/media/ott/konkan-coast-by-rail/index.m3u8', isActive: true },
  { videoId: 'deccan-plateau-slow-journey', title: 'Deccan Plateau: A Slow Journey', description: 'Basalt, cotton fields and level crossings between Pune and Hyderabad.', packId: 'travel_docs', genres: ['travel', 'landscape'], durationMinutes: 52, languages: ['English'], year: 2023, rating: 4.4, thumbnailUrl: thumb, streamUrl: '/media/ott/deccan-plateau-slow-journey/index.m3u8', isActive: true },
  { videoId: 'himalayan-narrow-gauge', title: 'Himalayan Narrow Gauge', description: 'The toy trains of the Kangra valley, shot across a monsoon week.', packId: 'travel_docs', genres: ['travel', 'heritage'], durationMinutes: 44, languages: ['English', 'Bengali'], year: 2022, rating: 4.8, thumbnailUrl: thumb, streamUrl: '/media/ott/himalayan-narrow-gauge/index.m3u8', isActive: true },
  { videoId: 'backwaters-and-bridges', title: 'Backwaters and Bridges', description: 'Kerala from the water, then north by bridge and ferry.', packId: 'travel_docs', genres: ['travel', 'nature'], durationMinutes: 39, languages: ['English', 'Malayalam'], year: 2025, rating: 4.3, thumbnailUrl: thumb, streamUrl: '/media/ott/backwaters-and-bridges/index.m3u8', isActive: true },

  // comedies
  { videoId: 'platform-nine', title: 'Platform Nine', description: 'Two strangers miss the same train and spend the night on the concourse.', packId: 'comedies', genres: ['comedy'], durationMinutes: 92, languages: ['Hindi'], year: 2023, rating: 4.1, thumbnailUrl: thumb, streamUrl: '/media/ott/platform-nine/index.m3u8', isActive: true },
  { videoId: 'overnight-express', title: 'Overnight Express', description: 'A family of six, one 3AC bay, eleven hours, no air conditioning.', packId: 'comedies', genres: ['comedy', 'family'], durationMinutes: 88, languages: ['Hindi', 'Tamil'], year: 2024, rating: 4.3, thumbnailUrl: thumb, streamUrl: '/media/ott/overnight-express/index.m3u8', isActive: true },
  { videoId: 'the-middle-berth', title: 'The Middle Berth', description: 'A travelling salesman negotiates the most contested square metre in India.', packId: 'comedies', genres: ['comedy'], durationMinutes: 79, languages: ['Hindi'], year: 2022, rating: 3.9, thumbnailUrl: thumb, streamUrl: '/media/ott/the-middle-berth/index.m3u8', isActive: true },

  // kids
  { videoId: 'signal-green', title: 'Signal Green', description: 'A signal box, a tortoise and the slowest train on the network.', packId: 'kids', genres: ['kids', 'animation'], durationMinutes: 34, languages: ['English', 'Hindi'], year: 2024, rating: 4.5, thumbnailUrl: thumb, streamUrl: '/media/ott/signal-green/index.m3u8', isActive: true },
  { videoId: 'little-loco', title: 'Little Loco', description: 'A shunting engine who wants to see the sea.', packId: 'kids', genres: ['kids', 'animation'], durationMinutes: 28, languages: ['English', 'Hindi', 'Tamil'], year: 2023, rating: 4.6, thumbnailUrl: thumb, streamUrl: '/media/ott/little-loco/index.m3u8', isActive: true },
  { videoId: 'the-station-masters-cat', title: "The Station Master's Cat", description: 'Nine lives, one platform, a timetable nobody follows.', packId: 'kids', genres: ['kids', 'animation'], durationMinutes: 31, languages: ['English'], year: 2025, rating: 4.2, thumbnailUrl: thumb, streamUrl: '/media/ott/the-station-masters-cat/index.m3u8', isActive: true },

  // thrillers
  { videoId: 'night-train-to-pune', title: 'Night Train to Pune', description: 'A compartment, a locked case and a passenger who is not on the manifest.', packId: 'thrillers', genres: ['thriller', 'mystery'], durationMinutes: 104, languages: ['Hindi', 'Marathi'], year: 2024, rating: 4.4, thumbnailUrl: thumb, streamUrl: '/media/ott/night-train-to-pune/index.m3u8', isActive: true },
  { videoId: 'the-vestibule', title: 'The Vestibule', description: 'Every coach is full, and the door between two of them never quite shuts.', packId: 'thrillers', genres: ['thriller', 'horror'], durationMinutes: 97, languages: ['English'], year: 2023, rating: 4.0, thumbnailUrl: thumb, streamUrl: '/media/ott/the-vestibule/index.m3u8', isActive: true },
  { videoId: 'last-berth', title: 'Last Berth', description: 'A porter agrees to one last delivery on the Delhi Rajdhani.', packId: 'thrillers', genres: ['thriller', 'crime'], durationMinutes: 111, languages: ['Hindi'], year: 2025, rating: 4.5, thumbnailUrl: thumb, streamUrl: '/media/ott/last-berth/index.m3u8', isActive: true },

  // mixed
  { videoId: 'window-seat', title: 'Window Seat', description: 'Six passengers, one long afternoon, and the country running past outside.', packId: 'mixed', genres: ['drama', 'travel'], durationMinutes: 39, languages: ['English', 'Hindi'], year: 2024, rating: 4.2, thumbnailUrl: thumb, streamUrl: '/media/ott/window-seat/index.m3u8', isActive: true },
  { videoId: 'sunday-special', title: 'Sunday Special', description: 'A food documentary about the long-distance pantry car.', packId: 'mixed', genres: ['food', 'travel'], durationMinutes: 46, languages: ['English', 'Hindi', 'Bengali'], year: 2023, rating: 4.4, thumbnailUrl: thumb, streamUrl: '/media/ott/sunday-special/index.m3u8', isActive: true },
];

module.exports = VIDEO_CATALOG;
