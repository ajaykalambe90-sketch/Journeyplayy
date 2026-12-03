import { useCallback, useEffect, useState } from 'react'
import * as api from '../services/api'

/** Loads one trip (booking + schedule + cab) for TripDetailPage. */
export function useTrip(bookingId) {
  const [trip, setTrip] = useState(null)
  const [loading, setLoading] = useState(Boolean(bookingId))
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!bookingId) return null
    setLoading(true)
    setError(null)
    try {
      const data = await api.getTrip(bookingId)
      setTrip(data)
      return data
    } catch (err) {
      setError(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [bookingId])

  useEffect(() => {
    load()
  }, [load])

  const patch = useCallback((updater) => {
    setTrip((current) => (current ? { ...current, ...updater(current) } : current))
  }, [])

  return { trip, loading, error, reload: load, patch }
}
