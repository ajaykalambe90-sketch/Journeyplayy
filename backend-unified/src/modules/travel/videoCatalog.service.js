/*
  Read side of the OTT catalogue: turns MongoDB video documents into the pack
  summaries and video payloads the API returns.

  The catalogue is optional, like the Mongo connection itself: when Mongo is not
  connected every read here returns an empty catalogue instead of throwing, so
  bundle pricing and the booking flow keep working on Postgres alone.
*/

const Video = require('../../models/video.model');
const mongo = require('../../config/db.mongo');
const { CONTENT_PACKS, findPack } = require('./contentPacks');

const PREVIEW_LIMIT = 3;

/** API shape: no _id, __v or internal fields. */
const toPublic = (doc) => {
  const video = doc.toObject ? doc.toObject() : doc;
  return {
    videoId: video.videoId,
    title: video.title,
    description: video.description || '',
    packId: video.packId,
    genres: video.genres || [],
    durationMinutes: video.durationMinutes,
    languages: video.languages || [],
    year: video.year ?? null,
    rating: video.rating ?? null,
    thumbnailUrl: video.thumbnailUrl || '',
    streamUrl: video.streamUrl || '',
    licenceExpiresAt: video.licenceExpiresAt ?? null,
  };
};

const catalogAvailable = () => mongo.isConnected();

const emptyPacks = () =>
  CONTENT_PACKS.map((pack) => ({ ...pack, videoCount: 0, totalMinutes: 0, sampleVideos: [] }));

/** Every pack with its title count, total runtime and a few previews. */
async function listPacks() {
  if (!catalogAvailable()) return { available: false, packs: emptyPacks() };

  const docs = await Video.find({ isActive: true }).sort({ rating: -1, title: 1 });
  const packs = emptyPacks();
  const byId = new Map(packs.map((pack) => [pack.id, pack]));

  for (const doc of docs) {
    const pack = byId.get(doc.packId);
    if (!pack) continue; // a title left on a retired pack
    pack.videoCount += 1;
    pack.totalMinutes += doc.durationMinutes;
    if (pack.sampleVideos.length < PREVIEW_LIMIT) pack.sampleVideos.push(toPublic(doc));
  }

  return { available: true, packs };
}

/** One pack with its full video list, or null when the pack id is unknown. */
async function getPack(packId) {
  const pack = findPack(packId);
  if (!pack) return null;

  if (!catalogAvailable()) return { ...pack, videoCount: 0, totalMinutes: 0, videos: [] };

  const docs = await Video.find({ packId, isActive: true }).sort({ title: 1 });
  const videos = docs.map(toPublic);
  return {
    ...pack,
    videoCount: videos.length,
    totalMinutes: videos.reduce((sum, video) => sum + video.durationMinutes, 0),
    videos,
  };
}

async function listVideos({ packId = null, limit = 50 } = {}) {
  if (!catalogAvailable()) return [];
  const filter = { isActive: true };
  if (packId) filter.packId = packId;
  const docs = await Video.find(filter).sort({ packId: 1, title: 1 }).limit(limit);
  return docs.map(toPublic);
}

async function getVideo(videoId) {
  if (!catalogAvailable()) return null;
  const doc = await Video.findOne({ videoId, isActive: true });
  return doc ? toPublic(doc) : null;
}

module.exports = { toPublic, catalogAvailable, listPacks, getPack, listVideos, getVideo };
