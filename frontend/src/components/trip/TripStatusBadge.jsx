/** Upcoming / Travelling / Completed / Cancelled from booking + schedule times. */
export function tripStatus(trip) {
  if (!trip) return 'upcoming'
  if (trip.status === 'cancelled') return 'cancelled'
  const departure = new Date(trip.schedule?.departureTime || 0).getTime()
  const arrival = new Date(trip.schedule?.arrivalTime || 0).getTime()
  const now = Date.now()
  if (trip.status === 'completed' || (arrival && now > arrival)) return 'completed'
  if (departure && now >= departure && now <= arrival) return 'travelling'
  return 'upcoming'
}

const TONE = {
  upcoming: { className: 'badge-teal', label: 'Upcoming' },
  travelling: { className: 'badge-saffron', label: 'Travelling now' },
  completed: { className: 'badge', label: 'Completed' },
  cancelled: { className: 'badge-danger', label: 'Cancelled' },
}

export function TripStatusBadge({ trip, status }) {
  const key = status || tripStatus(trip)
  const tone = TONE[key] || TONE.upcoming
  return <span className={`badge ${tone.className}`}>{tone.label}</span>
}
