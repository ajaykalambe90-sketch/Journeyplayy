import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Ticket,
  CalendarDays,
  Compass,
  Film,
  ArrowRight,
  CarFront,
  Clock3,
  Plus,
  Wallet,
} from 'lucide-react'
import { JourneyHeroCard } from '../components/trip/JourneyHeroCard'
import { TripRow } from '../components/trip/TripCard'
import { DashboardSkeleton, EmptyState } from '../components/ui/SkeletonLoader'
import { Stagger, StaggerItem, easeOut } from '../components/ui/motion'
import { useAuth } from '../hooks/useAuth'
import { useTrips } from '../hooks/useTrips'
import * as api from '../services/api'
import { bundleLabel } from '../utils/constants'
import { countdownLabel, daysUntil, formatDate, formatTime } from '../utils/dateHelpers'
import { formatINR } from '../utils/priceHelpers'

const QUICK_ACTIONS = [
  { to: '/book/train', label: 'Book a journey', icon: <CalendarDays size={17} /> },
  { to: '/trips', label: 'My trips', icon: <Ticket size={17} /> },
  { to: '/ott-passes', label: 'My passes', icon: <Film size={17} /> },
  { to: '/discover', label: 'Local guides', icon: <Compass size={17} /> },
]

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Six-month spend, drawn from the same trips the rest of the page uses. */
function SpendChart({ trips }) {
  const reduce = useReducedMotion()

  const months = useMemo(() => {
    const now = new Date()
    const buckets = []
    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: MONTH_LABELS[date.getMonth()],
        total: 0,
      })
    }
    const index = new Map(buckets.map((bucket) => [bucket.key, bucket]))
    trips.forEach((trip) => {
      const when = new Date(trip.schedule?.departureTime || '')
      if (Number.isNaN(when.getTime())) return
      const bucket = index.get(`${when.getFullYear()}-${when.getMonth()}`)
      if (!bucket) return
      bucket.total +=
        trip.totalAmount + (trip.hotelBooking?.totalAmount || 0) + (trip.ottBundle?.price || 0)
    })
    return buckets
  }, [trips])

  const max = Math.max(...months.map((month) => month.total), 1)
  const total = months.reduce((sum, month) => sum + month.total, 0)
  const label = `Spending over the last six months: ${months
    .map((month) => `${month.label} ${formatINR(month.total)}`)
    .join(', ')}`

  return (
    <div className="card card-pad dash-chart">
      <div className="row-between wrap" style={{ gap: 8 }}>
        <div>
          <p className="eyebrow">Spending</p>
          <p className="dash-chart-total num">{formatINR(total)}</p>
        </div>
        <span className="tiny muted">Last 6 months</span>
      </div>

      {total ? (
        <div className="spend-chart" role="img" aria-label={label}>
          {months.map((month, index) => (
            <div className="spend-col" key={month.key}>
              <div className="spend-track">
                <motion.span
                  className={`spend-bar ${month.total ? '' : 'is-empty'}`.trim()}
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${Math.max((month.total / max) * 100, month.total ? 6 : 3)}%` }}
                  transition={{ duration: 0.55, delay: reduce ? 0 : index * 0.06, ease: easeOut }}
                  title={`${month.label} · ${formatINR(month.total)}`}
                />
              </div>
              <span className="spend-month">{month.label}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="small muted">Paid journeys will show up here as a monthly breakdown.</p>
      )}
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const { upcoming, trips, loading } = useTrips()
  const [passes, setPasses] = useState([])

  useEffect(() => {
    let alive = true
    api
      .getUserOttBundles()
      .then((list) => alive && setPasses(list))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const next = upcoming[0]
  const activePass = passes.find((pass) => pass.status === 'active')
  const upcomingPass = passes.find((pass) => pass.status === 'pending')

  const paidTrips = useMemo(
    () => trips.filter((trip) => trip.paymentStatus === 'paid' && trip.status !== 'cancelled'),
    [trips],
  )

  const spend = paidTrips.reduce(
    (total, trip) =>
      total + trip.totalAmount + (trip.hotelBooking?.totalAmount || 0) + (trip.ottBundle?.price || 0),
    0,
  )

  const recent = useMemo(
    () => [...trips].sort((a, b) => Number(b.id) - Number(a.id)).slice(0, 4),
    [trips],
  )

  const livePasses = passes.filter((pass) => pass.status !== 'expired').length

  /* Only things that need a decision live here; anything already answered on the
     trip page is not repeated. */
  const alerts = useMemo(() => {
    const list = []
    if (next?.cabConsent) {
      const days = daysUntil(next.schedule?.departureTime)
      if (days <= 1) {
        list.push({
          key: 'cab',
          tone: 'saffron',
          icon: <CarFront size={16} />,
          text: `Your cab consent for ${next.schedule?.destinationName} is still open — confirm it from the trip page.`,
        })
      }
    }
    if (upcomingPass && next) {
      list.push({
        key: 'pass',
        tone: '',
        icon: <Clock3 size={16} />,
        text: `${bundleLabel(upcomingPass.bundleType)} unlocks at departure on ${formatDate(
          next.schedule?.departureTime,
          { weekday: true },
        )}.`,
      })
    }
    return list
  }, [next, upcomingPass])

  const firstName = user?.name?.split(' ')[0]

  return (
    <main className="page shell dash">
      <header className="dash-head">
        <div className="dash-head-copy">
          <p className="eyebrow">Signed in as {user?.email}</p>
          <h1 className="dash-title">
            {firstName}
            {firstName ? ', ' : ''}
            {next ? 'your next journey is ready' : 'where to next?'}
          </h1>
          <p className="dash-sub">
            {next
              ? `${upcoming.length} journey${upcoming.length === 1 ? '' : 's'} booked · next departure ${formatDate(
                  next.schedule?.departureTime,
                  { weekday: true },
                )} at ${formatTime(next.schedule?.departureTime)}`
              : 'Book a train or bus and JourneyPlay lines up the room, the cab and the entertainment.'}
          </p>
        </div>
        <div className="dash-head-actions">
          <Link className="btn btn-ghost btn-sm" to="/discover">
            <Compass size={14} /> Discover a city
          </Link>
          <Link className="btn btn-primary btn-sm" to="/book/train">
            <Plus size={14} /> New journey
          </Link>
        </div>
      </header>

      {loading && !trips.length ? (
        <DashboardSkeleton />
      ) : (
        <>
          <Stagger className="dash-stats" step={0.06}>
            <StaggerItem className="dash-stat-wrap">
              <div className="dash-stat">
                <span className="dash-stat-icon dash-stat-icon-saffron" aria-hidden="true">
                  <CalendarDays size={17} />
                </span>
                <div className="dash-stat-body">
                  <p className="dash-stat-value num">{upcoming.length}</p>
                  <p className="dash-stat-label">Upcoming journey{upcoming.length === 1 ? '' : 's'}</p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem className="dash-stat-wrap">
              <div className="dash-stat">
                <span className="dash-stat-icon dash-stat-icon-teal" aria-hidden="true">
                  <Ticket size={17} />
                </span>
                <div className="dash-stat-body">
                  <p className="dash-stat-value num">{trips.length}</p>
                  <p className="dash-stat-label">Journeys booked all time</p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem className="dash-stat-wrap">
              <div className="dash-stat">
                <span className="dash-stat-icon dash-stat-icon-gold" aria-hidden="true">
                  <Wallet size={17} />
                </span>
                <div className="dash-stat-body">
                  <p className="dash-stat-value num">{formatINR(spend)}</p>
                  <p className="dash-stat-label">Spent through JourneyPlay</p>
                </div>
              </div>
            </StaggerItem>
            <StaggerItem className="dash-stat-wrap">
              <div className="dash-stat">
                <span className="dash-stat-icon dash-stat-icon-teal" aria-hidden="true">
                  <Film size={17} />
                </span>
                <div className="dash-stat-body">
                  <p className="dash-stat-value num">{livePasses}</p>
                  <p className="dash-stat-label">Live or ready passes</p>
                </div>
              </div>
            </StaggerItem>
          </Stagger>

          {alerts.length ? (
            <div className="dash-alerts">
              {alerts.map((alert) => (
                <div key={alert.key} className={`pill-note ${alert.tone}`.trim()}>
                  <span style={{ flex: 'none', marginTop: 1 }}>{alert.icon}</span>
                  <span className="small">{alert.text}</span>
                </div>
              ))}
            </div>
          ) : null}

          <div className="sidebar-layout">
            <div className="stack-lg">
              <section className="stack">
                <div className="dash-section-head">
                  <div>
                    <h2 className="dash-section-title">Next journey</h2>
                    <p className="tiny muted">Everything already booked for this trip.</p>
                  </div>
                  <Link className="link small" to="/trips">
                    All trips <ArrowRight size={12} />
                  </Link>
                </div>

                {next ? (
                  <JourneyHeroCard trip={next} />
                ) : (
                  <EmptyState
                    title="Nothing booked yet"
                    body="Pick a route, add entertainment for the exact journey length, and choose a hotel that's awake when you arrive."
                    icon={<Ticket size={22} />}
                    action={
                      <Link className="btn btn-primary" to="/book/train">
                        Book a journey
                      </Link>
                    }
                  />
                )}
              </section>

              {recent.length ? (
                <section className="stack-sm">
                  <div className="dash-section-head">
                    <h3 className="dash-section-title dash-section-title-sm">Recent bookings</h3>
                    <span className="tiny muted">
                      {trips.length} total · newest first
                    </span>
                  </div>
                  <div className="dash-past">
                    {recent.map((trip) => (
                      <TripRow key={trip.id} trip={trip} />
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <aside className="stack">
              <div className="card card-pad dash-side">
                <p className="eyebrow">Quick actions</p>
                <div className="dash-qa">
                  {QUICK_ACTIONS.map((action) => (
                    <Link key={action.to} className="dash-qa-item" to={action.to}>
                      <span className="dash-qa-icon" aria-hidden="true">
                        {action.icon}
                      </span>
                      {action.label}
                    </Link>
                  ))}
                </div>
              </div>

              <SpendChart trips={paidTrips} />

              {activePass ? (
                <div className="card card-pad dash-side">
                  <div className="row-between">
                    <p className="eyebrow">Pass running</p>
                    <span className="badge badge-teal">
                      <Clock3 size={11} /> {countdownLabel(activePass.expiresAt)}
                    </span>
                  </div>
                  <h4 className="mt-2">{bundleLabel(activePass.bundleType)}</h4>
                  <p className="small muted">Unlocked for the current journey.</p>
                  <Link
                    className="btn btn-teal btn-sm btn-block mt-2"
                    to={`/trip/${activePass.bookingId}?tab=entertainment`}
                  >
                    Continue watching
                  </Link>
                </div>
              ) : null}
            </aside>
          </div>
        </>
      )}
    </main>
  )
}
