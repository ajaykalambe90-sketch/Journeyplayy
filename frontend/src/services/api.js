/*
  HTTP client for the JourneyPlay API (backend-unified).

  Every function keeps the shape the pages already consume, so the pages did not
  need to change when the mock store was removed. Auth uses a bearer access token
  with a one-shot refresh on 401.
*/

import { CONTENT_PACKS, CLASS_TYPES, CAB_PROVIDERS } from '../utils/constants'
import { calculateFare } from '../utils/priceHelpers'
import { isLateArrival } from '../utils/dateHelpers'

const BASE = import.meta.env.VITE_API_URL || '/api'
const SESSION_KEY = 'journeyplay:auth'

export class ApiError extends Error {
  constructor(message, status = 400, code = 'REQUEST_FAILED', details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

/* ------------------------------- session ------------------------------- */

export function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}

function writeSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  else localStorage.removeItem(SESSION_KEY)
  return session
}

let refreshing = null

async function refreshSession() {
  const session = readSession()
  if (!session?.refreshToken) return null
  if (refreshing) return refreshing

  refreshing = (async () => {
    try {
      const response = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      })
      if (!response.ok) {
        writeSession(null)
        return null
      }
      const tokens = await response.json()
      return writeSession({ ...session, ...tokens })
    } catch {
      return null
    } finally {
      refreshing = null
    }
  })()

  return refreshing
}

async function request(path, { method = 'GET', body, auth = true, retried = false, query } = {}) {
  const url = new URL(`${BASE}${path}`, window.location.origin)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return
      if (Array.isArray(value)) url.searchParams.set(key, value.join(','))
      else url.searchParams.set(key, value)
    })
  }

  const session = readSession()
  const headers = {}
  if (body !== undefined) headers['content-type'] = 'application/json'
  if (auth && session?.accessToken) headers.authorization = `Bearer ${session.accessToken}`

  let response
  try {
    response = await fetch(url.pathname + url.search, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Cannot reach the JourneyPlay API. Is the backend running?', 0, 'NETWORK_ERROR')
  }

  if (response.status === 401 && auth && !retried) {
    const refreshed = await refreshSession()
    if (refreshed) return request(path, { method, body, auth, retried: true, query })
  }

  if (response.status === 204) return null

  let payload = null
  const text = await response.text()
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = { error: text }
    }
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      (Array.isArray(payload?.details) ? payload.details[0]?.message : null) ||
      `Request failed (${response.status})`
    throw new ApiError(message, response.status, payload?.code, payload?.details)
  }

  return payload
}

/* --------------------------------- auth -------------------------------- */

export async function login({ email, password }) {
  const session = await request('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email, password },
  })
  return writeSession(session)
}

export async function register({ name, email, password, phone }) {
  return request('/auth/register', {
    method: 'POST',
    auth: false,
    body: { name, email, password, phone: phone || undefined },
  })
}

export async function verifyOtp({ email, otp }) {
  return request('/auth/verify-otp', { method: 'POST', auth: false, body: { email, otp } })
}

export async function me() {
  const { user } = await request('/auth/me')
  const session = readSession()
  if (session) writeSession({ ...session, user })
  return user
}

export async function logout() {
  const session = readSession()
  try {
    if (session?.refreshToken) {
      await request('/auth/logout', { method: 'POST', body: { refreshToken: session.refreshToken } })
    }
  } catch {
    /* the local session is cleared regardless */
  }
  writeSession(null)
  return { ok: true }
}

/* -------------------------------- travel ------------------------------- */

const classMultiplier = (value) => CLASS_TYPES.find((c) => c.value === value)?.multiplier ?? 1

const mapHotel = (hotel) =>
  hotel
    ? {
        ...hotel,
        image: hotel.image || hotel.images?.[0] || '',
        images: hotel.images || [],
      }
    : null

const mapTrip = (trip) =>
  trip
    ? {
        ...trip,
        hotelBooking: trip.hotelBooking
          ? { ...trip.hotelBooking, hotel: mapHotel(trip.hotelBooking.hotel) }
          : null,
      }
    : null

export async function searchTrains({ origin, destination, date, transportType = 'train', passengers = 1 }) {
  const { trains } = await request('/trains/search', {
    auth: false,
    query: { origin, destination, date, transportType, passengers },
  })
  return trains
}

export async function getTrain(scheduleId, date) {
  const { train } = await request(`/trains/${scheduleId}`, { auth: false, query: { date } })
  return train
}

/**
 * Fare quote. The backend is authoritative, but falls back to the shared fare
 * rules if the request fails so the summary still renders offline.
 */
export async function getFareQuote({ scheduleId, journeyDate, classType, passengers, schedule }) {
  try {
    const { fare } = await request(`/trains/${scheduleId}/fare`, {
      method: 'POST',
      body: { classType, journeyDate, passengers },
    })
    return fare
  } catch {
    if (!schedule) throw new ApiError('Could not quote this fare', 0, 'QUOTE_FAILED')
    return calculateFare(schedule, classMultiplier(classType), passengers)
  }
}

export async function createBooking({
  scheduleId,
  journeyDate,
  classType,
  passengers,
  contactPhone,
  contactEmail,
  cabConsent = false,
  cabPickupLocation = '',
  cabDropLocation = '',
}) {
  return request('/travel-bookings', {
    method: 'POST',
    body: {
      scheduleId,
      journeyDate,
      classType,
      passengers,
      contactPhone,
      contactEmail,
      cabConsent: Boolean(cabConsent),
      cabPickupLocation: cabConsent ? cabPickupLocation : undefined,
      cabDropLocation: cabConsent ? cabDropLocation : undefined,
    },
  })
}

export async function payBooking({ bookingId, method = 'upi' }) {
  const { trip } = await request(`/travel-bookings/${bookingId}/pay`, {
    method: 'POST',
    body: { method },
  })
  return mapTrip(trip)
}

export async function getBooking(bookingId) {
  const { trip } = await request(`/travel-bookings/${bookingId}`)
  return mapTrip(trip)
}

export async function getTrip(bookingId) {
  return getBooking(bookingId)
}

export async function getUserBookings({ status } = {}) {
  const { trips } = await request('/travel-bookings')
  const mapped = trips.map(mapTrip)
  return status ? mapped.filter((t) => t.status === status) : mapped
}

export async function getUserTrips() {
  const { trips } = await request('/travel-bookings')
  return trips.map(mapTrip)
}

export async function cancelBooking(bookingId) {
  const { booking } = await request(`/travel-bookings/${bookingId}/cancel`, { method: 'POST' })
  return booking
}

/* --------------------------- OTT micro-bundles ------------------------- */

/* Mirrors OTT_BUNDLE_CONFIG on the server; used for the instant upsell UI. */
const OTT_CONFIG = {
  '2hr': { durationMinutes: 120, price: 49, name: '2 Hour Journey Pack' },
  '4hr': { durationMinutes: 240, price: 89, name: '4 Hour Journey Pack' },
  '8hr': { durationMinutes: 480, price: 149, name: '8 Hour Journey Pack' },
  full_trip: { durationMinutes: 0, price: 199, name: 'Full Trip Access' },
}

export function bundleDuration(bundleType, journeyMinutes = 0) {
  if (bundleType === 'full_trip') return Number(journeyMinutes) + 120
  return OTT_CONFIG[bundleType]?.durationMinutes ?? 0
}

export function bundleList(journeyMinutes, contentPacks = CONTENT_PACKS) {
  return Object.entries(OTT_CONFIG).map(([bundleType, config]) => ({
    bundleType,
    name:
      bundleType === 'full_trip'
        ? `Full Trip (${Math.round(journeyMinutes / 60)}hr journey + 2hr buffer)`
        : config.name,
    durationMinutes: bundleDuration(bundleType, journeyMinutes),
    price: config.price,
    contentPacks,
  }))
}

/** The live shelves: title counts, total runtimes and previews from MongoDB. */
export async function getOttPacks() {
  const { packs, catalogAvailable } = await request('/ott/packs', { auth: false })
  return { packs: packs || [], catalogAvailable: Boolean(catalogAvailable) }
}

export async function getBundlesForBooking(bookingId) {
  const { bundles, contentPacks, catalogAvailable } = await request(`/ott/bookings/${bookingId}`)
  return {
    bundles: bundles || [],
    contentPacks: contentPacks || CONTENT_PACKS,
    catalogAvailable: Boolean(catalogAvailable),
  }
}

export async function selectBundle({ bookingId, bundleType, contentPack = 'mixed' }) {
  const { bundle } = await request(`/ott/bookings/${bookingId}/select`, {
    method: 'POST',
    body: { bundleType, contentPack },
  })
  // The server echoes the catalogue entry it matched; the static copy is a fallback.
  return {
    ...bundle,
    contentPackDetails:
      bundle?.contentPackDetails || CONTENT_PACKS.find((p) => p.id === contentPack),
  }
}

export async function getUserOttBundles() {
  const { passes } = await request('/ott/mine')
  return passes
}

/* -------------------------------- hotels ------------------------------- */

export async function suggestHotels({
  stationCode,
  arrivalTime = '12:00',
  checkInDate,
  checkOutDate,
  guests = 1,
  rooms = 1,
  maxPrice,
}) {
  const { hotels } = await request('/hotels/suggest', {
    auth: false,
    query: {
      stationCode,
      arrivalTime,
      checkInDate,
      checkOutDate,
      guests,
      rooms,
      maxPrice: maxPrice || undefined,
    },
  })

  const nights = Math.max(
    1,
    Math.round((new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24)) || 1,
  )

  return hotels.map((hotel) => ({
    ...mapHotel(hotel),
    nights,
    isLateArrival: isLateArrival(arrivalTime),
    totalEstimatedPrice: Math.round(hotel.pricePerNight * nights * rooms),
  }))
}

export async function getHotel(hotelId) {
  const { hotel } = await request(`/hotels/${hotelId}`, { auth: false })
  return mapHotel(hotel)
}

export async function bookHotel({
  bookingId,
  hotelId,
  roomTypeId,
  checkInDate,
  checkOutDate,
  guests = 1,
  rooms = 1,
  contactPhone,
  contactEmail,
}) {
  const { hotelBooking } = await request('/hotels/book', {
    method: 'POST',
    body: {
      bookingId,
      hotelId,
      roomTypeId,
      checkInDate,
      checkOutDate,
      guests,
      rooms,
      contactPhone,
      contactEmail,
    },
  })
  return { ...hotelBooking, hotel: mapHotel(hotelBooking.hotel) }
}

/* --------------------------------- cab --------------------------------- */

export async function estimateFare({ pickupLocation, dropLocation, provider = 'uber' }) {
  const { fareEstimate } = await request('/cabs/estimate', {
    method: 'POST',
    body: { pickupLocation, dropLocation, provider },
  })
  return fareEstimate
}

export async function createCabConsent({
  travelBookingId,
  consent,
  pickupLocation,
  dropLocation,
  pickupTime,
  provider = 'uber',
}) {
  return request('/cabs/consent', {
    method: 'POST',
    body: {
      travelBookingId: String(travelBookingId),
      consent,
      pickupLocation,
      dropLocation,
      pickupTime,
      provider,
    },
  })
}

export async function getCabBooking(travelBookingId) {
  const { cab } = await request(`/cabs/trip/${travelBookingId}`)
  return cab
}

export async function confirmCab({ travelBookingId, confirm }) {
  const { cab } = await request(`/cabs/trip/${travelBookingId}/confirm`, {
    method: 'POST',
    body: { confirm },
  })
  return cab
}

export const cabProviders = CAB_PROVIDERS

/* ------------------------------ discovery ------------------------------ */

export async function getRecommendations({ destination, categories, budget, tags, limit = 20 } = {}) {
  return request('/local-guide/recommendations', {
    auth: false,
    query: { destination, categories, budget, tags },
  }).then((result) =>
    limit && result.all?.length > limit
      ? { ...result, all: result.all.slice(0, limit), total: result.all.length }
      : result,
  )
}

export async function getSavedPlaces(bookingId) {
  const { items } = await request('/local-guide/saved', { query: { bookingId } })
  return items
}

export async function toggleSavedPlace(bookingId, placeId) {
  return request('/local-guide/saved', {
    method: 'POST',
    body: { bookingId: String(bookingId), placeId: String(placeId) },
  })
}
