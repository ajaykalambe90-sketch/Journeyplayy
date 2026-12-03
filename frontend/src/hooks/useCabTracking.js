import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from '../services/api'

const POLL_MS = 15000

/** Polls cab status while a trip is open. */
export function useCabTracking(bookingId) {
  const [cab, setCab] = useState(null)
  const [loading, setLoading] = useState(Boolean(bookingId))
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState(null)
  const alive = useRef(true)

  const refresh = useCallback(async () => {
    if (!bookingId) {
      setCab(null)
      return null
    }
    try {
      const data = await api.getCabBooking(bookingId)
      if (alive.current) {
        setCab(data)
        setError(null)
      }
      return data
    } catch (err) {
      if (alive.current) setError(err)
      return null
    } finally {
      if (alive.current) setLoading(false)
    }
  }, [bookingId])

  useEffect(() => {
    alive.current = true
    refresh()
    const id = setInterval(refresh, POLL_MS)
    return () => {
      alive.current = false
      clearInterval(id)
    }
  }, [refresh])

  const confirm = useCallback(
    async (next) => {
      setConfirming(true)
      try {
        const updated = await api.confirmCab({ travelBookingId: bookingId, confirm: next })
        setCab(updated)
        return updated
      } finally {
        setConfirming(false)
      }
    },
    [bookingId],
  )

  return { cab, loading, confirming, error, refresh, confirm, setCab }
}
