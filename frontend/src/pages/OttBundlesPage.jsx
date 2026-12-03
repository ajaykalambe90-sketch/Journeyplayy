import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Clock3, Check, Loader2, Sparkles } from 'lucide-react'
import { Select } from '../components/ui/Select'
import { OTT_BUNDLES, bundleLabel } from '../utils/constants'
import { durationLabel } from '../utils/dateHelpers'
import { formatINR } from '../utils/priceHelpers'
import { useAuth } from '../hooks/useAuth'
import { useTrips } from '../hooks/useTrips'
import { useOttCatalog } from '../hooks/useOttCatalog'
import { useToast } from '../hooks/useToast'
import * as api from '../services/api'

const JOURNEY_OPTIONS = [2, 4, 8, 13]

export function OttBundlesPage() {
  const { isAuthenticated } = useAuth()
  const { upcoming } = useTrips()
  const toast = useToast()
  const { packs, catalogAvailable, loading } = useOttCatalog()
  const [journeyHours, setJourneyHours] = useState(4)
  const [tripId, setTripId] = useState('')
  const [busy, setBusy] = useState('')
  const [localTrips, setLocalTrips] = useState([])

  useEffect(() => {
    if (!isAuthenticated) return
    let alive = true
    api
      .getUserTrips()
      .then((list) => {
        if (!alive) return
        const live = list.filter((t) => t.paymentStatus === 'paid' && t.status !== 'cancelled')
        setLocalTrips(live)
        setTripId((current) => current || live[0]?.id || '')
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [isAuthenticated])

  const journeyMinutes = journeyHours * 60
  const fitting = useMemo(
    () => OTT_BUNDLES.filter((b) => b.bundleType === 'full_trip' || b.durationMinutes >= journeyMinutes),
    [journeyMinutes],
  )
  const recommended = fitting.find((b) => b.bundleType !== 'full_trip')?.bundleType
  const totalTitles = packs.reduce((sum, pack) => sum + (pack.videoCount || 0), 0)

  const addToTrip = async (bundle) => {
    if (!tripId) return
    setBusy(bundle.bundleType)
    try {
      await api.selectBundle({ bookingId: tripId, bundleType: bundle.bundleType, contentPack: 'mixed' })
      toast.toast(`${bundleLabel(bundle.bundleType)} added to your trip`)
    } catch (err) {
      toast.error(err.message || 'Could not add the pass')
    } finally {
      setBusy('')
    }
  }

  const trips = localTrips.length ? localTrips : upcoming

  return (
    <main className="page shell">
      <div className="stack-sm" style={{ marginBottom: 20 }}>
        <p className="eyebrow">Micro-OTT</p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.5rem)' }}>Entertainment that ends with the journey</h1>
        <p className="soft" style={{ maxWidth: '62ch' }}>
          One payment per trip. No trial that turns into a subscription, no renewal while you're
          asleep. Pick the length that matches your ride.
        </p>
      </div>

      <div className="card card-pad stack-sm" style={{ marginBottom: 22 }}>
        <span className="label">How long is your journey?</span>
        <div className="row wrap" style={{ gap: 8 }}>
          {JOURNEY_OPTIONS.map((hours) => (
            <button
              key={hours}
              type="button"
              className="chip"
              aria-pressed={journeyHours === hours}
              onClick={() => setJourneyHours(hours)}
            >
              {hours}h{hours === 13 ? '+' : ''}
            </button>
          ))}
          <span className="tiny muted row" style={{ gap: 5 }}>
            <Clock3 size={12} /> Packs shorter than the ride are hidden — they'd expire mid-route.
          </span>
        </div>
      </div>

      <div className="grid-2">
        {fitting.map((bundle) => (
          <article key={bundle.bundleType} className="card card-pad stack-sm">
            <div className="row-between">
              <h3 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Film size={17} /> {bundle.bundleType === 'full_trip' ? 'Full trip access' : durationLabel(bundle.durationMinutes)}
              </h3>
              {recommended === bundle.bundleType ? (
                <span className="badge badge-gold">
                  <Sparkles size={11} /> Perfect for {durationLabel(journeyMinutes)}
                </span>
              ) : null}
            </div>
            <p className="small soft">{bundle.blurb}</p>
            <div className="row-between">
              <span className="num" style={{ fontFamily: 'var(--serif)', fontSize: '1.6rem' }}>
                {formatINR(bundle.price)}
              </span>
              <span className="tiny muted">one-time · expires after the trip</span>
            </div>

            <details>
              <summary className="small soft" style={{ cursor: 'pointer' }}>
                {packs.length} shelves · {totalTitles} titles inside
              </summary>
              <div className="stack-sm mt-2">
                {packs.map((pack) => (
                  <div key={pack.id} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
                    <Check size={13} style={{ color: 'var(--teal)', flex: 'none', marginTop: 3 }} />
                    <span className="small">
                      <strong>{pack.name}</strong>
                      {pack.videoCount ? (
                        <span className="muted">
                          {' '}
                          · {pack.videoCount} titles · {durationLabel(pack.totalMinutes)}
                        </span>
                      ) : null}
                      <span className="muted"> — {pack.description}</span>
                      {pack.sampleVideos?.length ? (
                        <span className="tiny muted" style={{ display: 'block' }}>
                          {pack.sampleVideos.map((video) => video.title).join(' · ')}
                        </span>
                      ) : null}
                    </span>
                  </div>
                ))}
              </div>
              {!catalogAvailable && !loading ? (
                <p className="tiny muted mt-2">
                  The streaming catalogue is offline right now — passes still activate with your
                  ticket.
                </p>
              ) : null}
            </details>

            {isAuthenticated && trips.length ? (
              <div className="stack-sm">
                <label className="field">
                  <span className="label">Add to a trip</span>
                  <Select
                    value={tripId}
                    onChange={(nextTripId) => setTripId(nextTripId)}
                    aria-label="Add this pass to a trip"
                  >
                    {trips.map((trip) => (
                      <option key={trip.id} value={trip.id}>
                        {trip.schedule?.destinationName} · {trip.pnr || 'pending'}
                      </option>
                    ))}
                  </Select>
                </label>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => addToTrip(bundle)}
                  disabled={Boolean(busy)}
                >
                  {busy === bundle.bundleType ? <Loader2 size={14} /> : null}
                  {busy === bundle.bundleType ? 'Adding…' : 'Add this pass'}
                </button>
                <p className="tiny muted">
                  Applied to the booking immediately — a pass is only allowed on a paid booking.
                </p>
              </div>
            ) : (
              <Link className="btn btn-ghost btn-sm" to="/book/train">
                Book a journey to add a pass
              </Link>
            )}
          </article>
        ))}
      </div>

      <section className="mt-4 panel-ink" style={{ padding: 24 }}>
        <div className="row-between wrap">
          <div>
            <h3 style={{ color: 'var(--cream)' }}>Charged for 30 days, watched for three hours?</h3>
            <p className="small" style={{ color: 'rgba(250,245,236,0.7)' }}>
              A 4-hour pass at ₹89 replaces a ₹499 monthly subscription you'd forget to cancel.
            </p>
          </div>
          <Link className="btn btn-primary btn-sm" to="/ott-passes">
            My passes
          </Link>
        </div>
      </section>
    </main>
  )
}
