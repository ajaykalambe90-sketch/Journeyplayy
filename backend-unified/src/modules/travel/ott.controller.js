const ottService = require('./ottBundle.service');
const tripService = require('./trip.service');
const videoCatalog = require('./videoCatalog.service');
const { AppError } = require('../../shared/middleware/errorHandler');

const packages = async (req, res, next) => {
  try {
    const journeyMinutes = req.query.journeyMinutes ? Number(req.query.journeyMinutes) : null;
    const { bundles, contentPacks, catalogAvailable } = await ottService.getAvailableBundles(journeyMinutes);
    res.json({ bundles, contentPacks, catalogAvailable });
  } catch (error) {
    next(error);
  }
};

const forBooking = async (req, res, next) => {
  try {
    const payload = await ottService.getBundlesForBooking(req.params.bookingId, req.user.id);
    res.json(payload);
  } catch (error) {
    next(error);
  }
};

/** The shelves on their own: title counts, total runtime, top previews. */
const packs = async (req, res, next) => {
  try {
    const catalog = await videoCatalog.listPacks();
    res.json({ packs: catalog.packs, catalogAvailable: catalog.available });
  } catch (error) {
    next(error);
  }
};

/** One shelf with every title it holds. */
const pack = async (req, res, next) => {
  try {
    const found = await videoCatalog.getPack(req.params.packId);
    if (!found) throw new AppError('Unknown content pack', 404, 'INVALID_CONTENT_PACK');
    res.json({ pack: found });
  } catch (error) {
    next(error);
  }
};

const video = async (req, res, next) => {
  try {
    const found = await videoCatalog.getVideo(req.params.videoId);
    if (!found) throw new AppError('Video not found', 404, 'VIDEO_NOT_FOUND');
    res.json({ video: found });
  } catch (error) {
    next(error);
  }
};

const select = async (req, res, next) => {
  try {
    const { bundleType, contentPack, startAt } = req.body || {};
    if (!bundleType) throw new AppError('bundleType is required', 400, 'INVALID_BUNDLE');
    if (!contentPack) throw new AppError('contentPack is required', 400, 'INVALID_CONTENT_PACK');

    const bundle = await ottService.selectBundle({
      bookingId: req.params.bookingId,
      userId: req.user.id,
      bundleType,
      contentPack,
      startAt,
    });
    res.status(201).json({ bundle });
  } catch (error) {
    next(error);
  }
};

/** Every pass the user owns, joined with its trip and activated when the journey has begun. */
const mine = async (req, res, next) => {
  try {
    const trips = await tripService.listTrips(req.user.id);
    const now = Date.now();
    const passes = [];

    for (const trip of trips) {
      if (!trip.schedule) continue;
      const departure = new Date(trip.schedule.departureTime).getTime();

      if (trip.ottBundles?.length && departure <= now && new Date(trip.schedule.arrivalTime).getTime() >= now) {
        const activated = await ottService.activateBundleForJourney(trip.id);
        if (activated) {
          trip.ottBundles = activated;
          trip.ottBundle = activated[0] || trip.ottBundle;
        }
      }

      for (const bundle of trip.ottBundles || []) {
        passes.push({
          ...bundle,
          bookingId: trip.id,
          pnr: trip.pnr,
          schedule: trip.schedule,
        });
      }
    }

    passes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json({ passes });
  } catch (error) {
    next(error);
  }
};

module.exports = { packages, forBooking, select, mine, packs, pack, video };
