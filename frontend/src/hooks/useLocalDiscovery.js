import { useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api'
import { isOpenNow } from '../utils/placeHelpers'

/** Recommendation fetching, filtering and "save to trip" for one city. */
export function useLocalDiscovery(city, bookingId) {
  const [data, setData] = useState({ all: [], grouped: {}, total: 0 })
  const [loading, setLoading] = useState(Boolean(city))
  const [error, setError] = useState(null)
  const [savedPlaces, setSavedPlaces] = useState([])
  const [filters, setFilters] = useState({ category: 'all', budget: '', openNow: false, maxDistance: 12 })

  useEffect(() => {
    if (!city) return
    let alive = true
    setLoading(true)
    setError(null)
    api
      .getRecommendations({ destination: city })
      .then((res) => alive && setData(res))
      .catch((err) => alive && setError(err))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [city])

  useEffect(() => {
    if (!bookingId) return
    let alive = true
    api
      .getSavedPlaces(bookingId)
      .then((items) => alive && setSavedPlaces(items))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [bookingId])

  const toggleSave = useCallback(
    async (placeId) => {
      if (!bookingId) return false
      const { saved } = await api.toggleSavedPlace(bookingId, placeId)
      setSavedPlaces((current) =>
        saved
          ? [...current, { bookingId, placeId, place: data.all.find((p) => p.id === placeId) }]
          : current.filter((s) => s.placeId !== placeId),
      )
      return saved
    },
    [bookingId, data.all],
  )

  const visible = useMemo(() => {
    return data.all.filter((place) => {
      if (filters.category !== 'all' && place.category !== filters.category) return false
      if (filters.budget && place.priceLevel !== filters.budget) return false
      if (filters.maxDistance && place.distanceFromStation > filters.maxDistance) return false
      if (filters.openNow && !isOpenNow(place.openingHours)) return false
      return true
    })
  }, [data.all, filters])

  const savedIds = useMemo(() => new Set(savedPlaces.map((s) => s.placeId)), [savedPlaces])

  return {
    place: null,
    recommendations: visible,
    all: data.all,
    total: data.total,
    loading,
    error,
    filters,
    setFilters,
    savedPlaces,
    savedIds,
    toggleSave,
    isSaved: (id) => savedIds.has(id),
  }
}
