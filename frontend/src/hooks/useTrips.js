import { useContext } from 'react'
import { TripContext } from '../context/TripContext'

export function useTrips() {
  const ctx = useContext(TripContext)
  if (!ctx) throw new Error('useTrips must be used inside TripProvider')
  return ctx
}
