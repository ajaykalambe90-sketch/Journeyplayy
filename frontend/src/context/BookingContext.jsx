import { createContext, useCallback, useMemo, useState } from 'react'

/*
  BookingContext holds only what has to survive between pages of one booking:
  the chosen train + class, passengers and contact, the pending OTT pick and the
  cab consent. Each page still owns its own form state.

  The cab fields map 1:1 to `cabPickupLocation` / `cabDropLocation` in the
  backend bookSchema, so getBookingPayload() is already a valid request body.
*/

export const BookingContext = createContext(null)

const EMPTY = {
  train: null, // { schedule, classType }
  passengers: [],
  contact: { phone: '', email: '' },
  ott: null, // { bundleType, contentPack } — applied after payment
  cab: { consent: false, notify: true, pickup: '', drop: '' },
  currentStep: 'search',
  completedSteps: [],
}

const STORAGE_KEY = 'journeyplay:booking-draft'

function readDraft() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null')
    return raw && raw.train ? { ...EMPTY, ...raw } : EMPTY
  } catch {
    return EMPTY
  }
}

export function BookingProvider({ children }) {
  const [bookingData, setBookingData] = useState(readDraft)

  const persist = useCallback((next) => {
    setBookingData(next)
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* storage full or blocked: in-memory state still works */
    }
  }, [])

  /** updateStep('train', { schedule, classType }) — merges a slice. */
  const updateStep = useCallback(
    (step, data) => {
      setBookingData((prev) => {
        const next = {
          ...prev,
          ...data,
          currentStep: step || prev.currentStep,
          completedSteps:
            step && !prev.completedSteps.includes(step)
              ? [...prev.completedSteps, step]
              : prev.completedSteps,
        }
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        } catch {
          /* ignore */
        }
        return next
      })
    },
    [],
  )

  const setTrain = useCallback((train) => updateStep('train', { train }), [updateStep])
  const setPassengers = useCallback(
    (passengers) => updateStep('passengers', { passengers }),
    [updateStep],
  )
  const setContact = useCallback((contact) => updateStep('passengers', { contact }), [updateStep])
  const setOtt = useCallback((ott) => updateStep('extras', { ott }), [updateStep])
  const setCab = useCallback(
    (patch) => setBookingData((prev) => ({ ...prev, cab: { ...prev.cab, ...patch } })),
    [],
  )

  const clearBooking = useCallback(() => {
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setBookingData(EMPTY)
  }, [])

  /** Valid body for POST /travel-bookings (bookSchema in travel.schemas.js). */
  const getBookingPayload = useCallback(
    () => ({
      scheduleId: bookingData.train?.schedule?.id ?? null,
      journeyDate: bookingData.train?.schedule?.departureTime?.slice(0, 10) ?? null,
      classType: bookingData.train?.classType ?? null,
      passengers: bookingData.passengers,
      contactPhone: bookingData.contact.phone,
      contactEmail: bookingData.contact.email,
      cabConsent: bookingData.cab.consent,
      cabPickupLocation: bookingData.cab.pickup,
      cabDropLocation: bookingData.cab.drop,
    }),
    [bookingData],
  )

  const value = useMemo(
    () => ({
      bookingData,
      updateStep,
      setTrain,
      setPassengers,
      setContact,
      setOtt,
      setCab,
      clearBooking,
      getBookingPayload,
    }),
    [bookingData, updateStep, setTrain, setPassengers, setContact, setOtt, setCab, clearBooking, getBookingPayload],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}
