import { Footprints, MapPin } from 'lucide-react'

export function DistanceBadge({ km, from = 'station', walk = true }) {
  if (km == null) return null
  const minutes = Math.max(2, Math.round((km / 4.5) * 60))
  return (
    <span className="badge">
      {walk ? <Footprints size={11} /> : <MapPin size={11} />}
      {km.toFixed(1)} km from {from} · {minutes} min
    </span>
  )
}
