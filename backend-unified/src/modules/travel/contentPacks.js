/*
  Content packs are the taxonomy an OTT bundle points at (which shelf of the
  catalogue a pass unlocks). The videos inside those shelves live in MongoDB —
  see src/models/video.model.js and videoCatalog.service.js.
*/

const CONTENT_PACKS = [
  { id: 'travel_docs', name: 'Travel Documentaries', description: 'Explore destinations, cultures, journeys' },
  { id: 'comedies', name: 'Light Comedies', description: 'Fun, relaxed viewing for travel' },
  { id: 'kids', name: 'Kids & Family', description: 'Child-friendly content for family trips' },
  { id: 'thrillers', name: 'Thrillers & Mystery', description: 'Engaging stories for long journeys' },
  { id: 'mixed', name: 'Mixed Selection', description: 'Curated variety for any mood' },
];

const PACK_IDS = CONTENT_PACKS.map((pack) => pack.id);

const findPack = (packId) => CONTENT_PACKS.find((pack) => pack.id === packId) || null;

module.exports = { CONTENT_PACKS, PACK_IDS, findPack };
