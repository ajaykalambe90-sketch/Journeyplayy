import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, CalendarDays } from 'lucide-react'
import { TripCard } from '../components/trip/TripCard'
import { EmptyState, CardSkeleton } from '../components/ui/SkeletonLoader'
import { easeOut } from '../components/ui/motion'
import { useTrips } from '../hooks/useTrips'

const FILTERS = [
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
  { key: 'all', label: 'All trips' },
]

export function MyTripsPage() {
  const { trips, upcoming, past, loading, refreshTrips } = useTrips()
  const [filter, setFilter] = useState('upcoming')

  const list = filter === 'upcoming' ? upcoming : filter === 'past' ? past : trips
  const key = loading && !trips.length ? 'loading' : filter

  return (
    <main className="page shell">
      <div className="row-between wrap" style={{ marginBottom: 20 }}>
        <div className="stack-sm">
          <p className="eyebrow">Everything you've booked</p>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)' }}>My trips</h1>
        </div>
        <div className="row wrap">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => refreshTrips()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <Link className="btn btn-primary btn-sm" to="/book/train">
            <Plus size={14} /> New journey
          </Link>
        </div>
      </div>

      <div className="chip-row" role="group" aria-label="Filter trips" style={{ marginBottom: 18 }}>
        {FILTERS.map((item) => {
          const count = item.key === 'all' ? trips.length : item.key === 'upcoming' ? upcoming.length : past.length
          return (
            <button
              key={item.key}
              type="button"
              className="chip"
              aria-pressed={filter === item.key}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
              <span className="tiny muted">{count}</span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: easeOut }}
        >
          {key === 'loading' ? (
            <div className="grid-2">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : list.length ? (
            <div className="grid-2">
              {list.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={
                filter === 'past'
                  ? 'No past journeys yet'
                  : filter === 'upcoming' && trips.length
                    ? 'Nothing coming up'
                    : 'No trips booked yet'
              }
              body={
                filter === 'upcoming' && trips.length
                  ? `All ${trips.length} of your journeys have finished — they are under Past. Book the next one and it will show up here.`
                  : "A journey takes about a minute: pick a train or bus, add entertainment, and choose a hotel that's awake when you arrive."
              }
              icon={<CalendarDays size={22} />}
              action={
                <Link className="btn btn-primary" to="/book/train">
                  {trips.length ? 'Book a new journey' : 'Book your first journey'}
                </Link>
              }
            />
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  )
}
