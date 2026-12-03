import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Film, Hotel, CarFront, Clock3, ShieldCheck, Sparkles, TrainFront } from 'lucide-react'
import { TrainSearchForm } from '../components/booking/TrainSearchForm'
import { DestinationCarousel } from '../components/home/DestinationCarousel'
import { addDays, todayISO } from '../utils/dateHelpers'

export function HomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState({
    transportType: 'train',
    origin: 'NDLS',
    destination: 'BCT',
    date: addDays(todayISO(), 1),
    passengers: 2,
  })
  const [errors, setErrors] = useState({})

  const submit = () => {
    const next = {}
    if (!search.origin) next.origin = 'Choose a boarding station'
    if (!search.destination) next.destination = 'Choose a destination'
    if (search.origin && search.origin === search.destination) next.destination = 'Origin and destination must differ'
    setErrors(next)
    if (Object.keys(next).length) return
    const params = new URLSearchParams({
      transportType: search.transportType || 'train',
      origin: search.origin,
      destination: search.destination,
      date: search.date,
      passengers: String(search.passengers),
    })
    navigate(`/book/train?${params.toString()}`)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-img" aria-hidden="true">
          <img
            src="/images/journey-window.jpg"
            alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <div className="shell hero-inner">
          <div className="stack">
            <p className="eyebrow" style={{ color: '#f0b27a' }}>
              Train or bus + hotel + cab + entertainment
            </p>
            <h1>One journey. Everything else sorted before you arrive.</h1>
            <p className="hero-lead">
              Book the train or the bus, and JourneyPlay lines up a room that keeps a 24-hour
              desk, a cab that meets the platform, and entertainment that ends when the journey
              does.
            </p>
            <div className="row wrap" style={{ gap: 18, color: 'rgba(250,245,236,0.8)' }}>
              <span className="row small" style={{ gap: 7 }}>
                <Clock3 size={15} /> Pay for the hours you travel
              </span>
              <span className="row small" style={{ gap: 7 }}>
                <ShieldCheck size={15} /> Cab booked only with consent
              </span>
            </div>
          </div>

          <div className="hero-search">
            <div className="row-between" style={{ marginBottom: 14 }}>
              <strong style={{ fontFamily: 'var(--serif)', fontSize: '1.2rem' }}>
                Where to?
              </strong>
              <span className="badge badge-teal">
                <Sparkles size={11} /> 5 routes live
              </span>
            </div>
            <TrainSearchForm value={search} onChange={setSearch} onSubmit={submit} errors={errors} />
          </div>
        </div>
      </section>

      <main className="page shell">
        <DestinationCarousel />

        <section className="stack-lg mt-4">
          <div className="row-between wrap">
            <div className="stack-sm">
              <p className="eyebrow">The whole trip, on one line</p>
              <h2>From platform to front door, nothing left to book</h2>
            </div>
          </div>

          <div className="card lp-ticket">
            <div className="lp-left">
              <p className="eyebrow" style={{ color: 'var(--saffron-dark)' }}>
                One booking, four moving parts
              </p>

              <h3 className="lp-route">New Delhi &rarr; Pune Junction</h3>

              <div className="lp-times">
                <div className="lp-end">
                  <strong className="lp-time">16:25</strong>
                  <span className="lp-code">NDLS</span>
                  <span className="lp-date">Fri, 12 Dec</span>
                </div>

                <div className="lp-rail" aria-hidden="true">
                  <span className="lp-rail-line" />
                  <span className="lp-rail-train">
                    <TrainFront size={13} />
                  </span>
                </div>

                <div className="lp-end lp-end-arrive">
                  <strong className="lp-time">09:05</strong>
                  <span className="lp-code">PUNE</span>
                  <span className="lp-date">Sat, 13 Dec</span>
                </div>
              </div>

              <div className="row wrap" style={{ gap: 8 }}>
                <span className="badge">2 passengers</span>
                <span className="badge">3AC · ₹2,610</span>
                <span className="badge badge-teal">16h 40m</span>
              </div>
            </div>

            <span className="lp-perf" aria-hidden="true" />

            <div className="lp-attached">
              <p className="eyebrow">Attached at checkout</p>

              <ul className="lp-attach-list">
                <li className="lp-attach">
                  <span
                    className="feature-icon"
                    style={{ background: 'var(--teal-soft)', color: 'var(--teal)' }}
                  >
                    <Hotel size={16} />
                  </span>
                  <span>
                    <strong>Room held until 1 am</strong>
                    <span className="lp-attach-note">24-hour desk, 800 m from the platform</span>
                  </span>
                </li>
                <li className="lp-attach">
                  <span
                    className="feature-icon"
                    style={{ background: 'var(--gold-soft)', color: '#8a6412' }}
                  >
                    <CarFront size={16} />
                  </span>
                  <span>
                    <strong>Cab queued, not sent</strong>
                    <span className="lp-attach-note">You confirm 20 minutes before arrival</span>
                  </span>
                </li>
                <li className="lp-attach">
                  <span className="feature-icon">
                    <Film size={16} />
                  </span>
                  <span>
                    <strong>A pass that ends with the ride</strong>
                    <span className="lp-attach-note">2 hours on board, nothing renewing</span>
                  </span>
                </li>
              </ul>

              <div className="lp-total">
                <div>
                  <span className="lp-total-label">Everything above</span>
                  <strong className="lp-total-value">₹3,290 for two</strong>
                </div>
                <Link className="btn btn-primary btn-sm" to="/book/train">
                  Start a journey
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="card card-pad mt-4 row-between wrap" style={{ gap: 18 }}>
          <div>
            <h3>Your next journey is about an hour of planning away.</h3>
            <p className="small soft mt-1">
              Sign in with the demo account and the whole flow is already populated.
            </p>
          </div>
          <div className="row wrap">
            <Link className="btn btn-primary" to="/book/train">
              Start booking
            </Link>
            <Link className="btn btn-ghost" to="/login">
              Use the demo account
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
