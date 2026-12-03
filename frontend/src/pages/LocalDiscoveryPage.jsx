import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Compass, ArrowRight } from 'lucide-react'
import { DiscoveryBoard } from '../components/discovery/DiscoveryBoard'
import { STATIONS } from '../utils/constants'
import { EmptyState } from '../components/ui/SkeletonLoader'

export function LocalDiscoveryPage() {
  const { city } = useParams()
  const [params] = useSearchParams()
  const bookingId = params.get('bookingId') || undefined
  const known = STATIONS.some((s) => s.city.toLowerCase() === String(city || '').toLowerCase())

  return (
    <main className="page shell">
      <div className="stack-sm" style={{ marginBottom: 20 }}>
        <p className="eyebrow">Local discovery</p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)' }}>
          {city ? `Eat, walk, look around in ${city}` : 'Pick a city'}
        </h1>
        <p className="small soft">
          Everything below is reachable from the station, with hours and rough prices so you can
          plan a late arrival or a long halt.
        </p>
      </div>

      {!city ? (
        <div className="chip-row" style={{ marginBottom: 20 }}>
          {STATIONS.map((station) => (
            <Link key={station.code} className="chip" to={`/discover/${encodeURIComponent(station.city)}`}>
              <Compass size={13} /> {station.city}
            </Link>
          ))}
        </div>
      ) : null}

      {city && !known ? (
        <EmptyState
          title={`No guide for ${city} yet`}
          body="Our seeded guide covers New Delhi, Mumbai, Bangalore, Chennai, Kolkata, Pune and Jaipur."
          icon={<Compass size={22} />}
          action={
            <Link className="btn btn-primary btn-sm" to="/discover">
              Browse covered cities <ArrowRight size={13} />
            </Link>
          }
        />
      ) : city ? (
        <DiscoveryBoard city={city} bookingId={bookingId} />
      ) : null}
    </main>
  )
}
