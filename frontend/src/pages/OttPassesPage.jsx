import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Clock3, ArrowRight } from 'lucide-react'
import { EmptyState } from '../components/ui/SkeletonLoader'
import * as api from '../services/api'
import { bundleLabel, contentPackLabel } from '../utils/constants'
import { countdownLabel, formatDate, formatTime } from '../utils/dateHelpers'
import { formatINR } from '../utils/priceHelpers'

const GROUPS = [
  { key: 'active', label: 'Active now' },
  { key: 'pending', label: 'Ready to start' },
  { key: 'expired', label: 'Finished' },
]

export function OttPassesPage() {
  const [passes, setPasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    api
      .getUserOttBundles()
      .then((list) => alive && setPasses(list))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  return (
    <main className="page shell">
      <div className="row-between wrap" style={{ marginBottom: 20 }}>
        <div className="stack-sm">
          <p className="eyebrow">Your entertainment</p>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)' }}>Journey passes</h1>
        </div>
        <Link className="btn btn-primary btn-sm" to="/ott-bundles">
          Get another pass
        </Link>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      {loading ? (
        <div className="stack">
          <div className="skeleton" style={{ height: 90, borderRadius: 16 }} />
          <div className="skeleton" style={{ height: 90, borderRadius: 16 }} />
        </div>
      ) : !passes.length ? (
        <EmptyState
          title="No passes yet"
          body="Passes appear here after you add one to a booking — active ones count down, finished ones stay in the history."
          icon={<Film size={22} />}
          action={
            <Link className="btn btn-primary" to="/ott-bundles">
              Browse passes
            </Link>
          }
        />
      ) : (
        <div className="stack-lg">
          {GROUPS.map((group) => {
            const items = passes.filter((pass) => pass.status === group.key)
            if (!items.length) return null
            return (
              <section key={group.key} className="stack-sm">
                <div className="row-between">
                  <h3>{group.label}</h3>
                  <span className="tiny muted">{items.length}</span>
                </div>
                <div className="stack-sm">
                  {items.map((pass) => (
                    <article key={pass.id} className="card card-pad row-between wrap" style={{ gap: 12 }}>
                      <div className="row" style={{ gap: 12 }}>
                        <span
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 12,
                            display: 'grid',
                            placeItems: 'center',
                            background: 'var(--gold-soft)',
                            color: '#8a6412',
                            flex: 'none',
                          }}
                        >
                          <Film size={17} />
                        </span>
                        <div>
                          <strong className="small">{bundleLabel(pass.bundleType)}</strong>
                          <p className="tiny muted">
                            {contentPackLabel(pass.contentPack)} · {formatINR(pass.price)} ·{' '}
                            {pass.schedule
                              ? `${pass.schedule.originCode} → ${pass.schedule.destinationCode}`
                              : 'Trip removed'}
                          </p>
                          <p className="tiny muted row" style={{ gap: 4 }}>
                            <Clock3 size={11} />
                            {pass.status === 'active'
                              ? countdownLabel(pass.expiresAt)
                              : pass.status === 'pending' && pass.schedule
                                ? `Starts ${formatDate(pass.schedule.departureTime, { weekday: true })} at ${formatTime(pass.schedule.departureTime)}`
                                : pass.expiresAt
                                  ? `Ended ${formatDate(pass.expiresAt, { weekday: true })}`
                                  : 'Not started'}
                          </p>
                        </div>
                      </div>
                      <Link className="btn btn-ghost btn-sm" to={`/trip/${pass.bookingId}?tab=entertainment`}>
                        Open trip <ArrowRight size={13} />
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      )}

      <p className="tiny muted mt-4">
        Passes activate at departure and expire two hours after arrival, whichever comes first.
      </p>
    </main>
  )
}
