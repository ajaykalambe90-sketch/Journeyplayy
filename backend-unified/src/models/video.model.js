/*
  Video metadata for the micro-OTT catalogue.

  One document per title. `packId` is the shelf a title belongs to and must be
  one of the pack ids in src/modules/travel/contentPacks.js. Bundles are sold
  against a pack, not against individual videos, so this collection is read-only
  from the API's point of view — the catalogue is seeded/ingested out of band.
*/

const mongoose = require('mongoose');
const { PACK_IDS } = require('../modules/travel/contentPacks');

const videoSchema = new mongoose.Schema(
  {
    videoId: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    packId: { type: String, required: true, enum: PACK_IDS },
    genres: { type: [String], default: [] },
    durationMinutes: { type: Number, required: true, min: 1 },
    languages: { type: [String], default: ['English'] },
    year: { type: Number, min: 1900, max: 2100, default: null },
    rating: { type: Number, min: 0, max: 10, default: null },
    thumbnailUrl: { type: String, default: '' },
    streamUrl: { type: String, default: '' },
    licenceExpiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'videos' }
);

// The catalogue is queried by shelf and only ever shows active titles.
videoSchema.index({ packId: 1, isActive: 1 });

module.exports = mongoose.models.Video || mongoose.model('Video', videoSchema);
