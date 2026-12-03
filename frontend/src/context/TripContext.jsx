import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api'
import { useAuth } from '../hooks/useAuth'

export const TripContext = createContext(null)

export function TripProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [loaded, setLoaded] = useState(false)

  const refreshTrips = useCallback(async () => {
    if (!isAuthenticated) return []
    setLoading(true)
    setError(null)
    try {
      const list = await api.getUserTrips()
      setTrips(list)
      setLoaded(true)
      return list
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isAuthenticated) {
      setTrips([])
      setLoaded(false)
      return
    }
    if (!loaded) refreshTrips().catch(() => {})
  }, [isAuthenticated, loaded, refreshTrips])

  const { upcoming, past } = useMemo(() => {
    const now = Date.now()
    return {
      upcoming: trips.filter(
        (t) => t.status !== 'cancelled' && new Date(t.schedule?.arrivalTime || 0).getTime() >= now,
      ),
      past: trips.filter(
        (t) => t.status === 'cancelled' || new Date(t.schedule?.arrivalTime || 0).getTime() < now,
      ),
    }
  }, [trips])

  const value = useMemo(
    () => ({ trips, upcoming, past, loading, error, refreshTrips, loaded }),
    [trips, upcoming, past, loading, error, refreshTrips, loaded],
  )

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}
