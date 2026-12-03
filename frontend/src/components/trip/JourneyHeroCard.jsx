import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CarFront, Film, Hotel, Users } from 'lucide-react'
import { TripStatusBadge, tripStatus } from './TripStatusBadge'
import { classLabel } from '../../utils/constants'
import { daysUntil, durationLabel, formatDate, formatTime } from '../../utils/dateHelpers'
import { formatINR } from '../../utils/priceHelpers'

/** "Today" / "Tomorrow" / "in 4 days" for the departure of an upcoming trip. */
function countdownLabel(value) {
  const days = daysUntil(value)
  if (days === 0) return 'Departs today'
  if (days === 1) return 'Departs tomorrow'
  if (days < 0) return 'In progress'
  return `In ${days} days`
}

export function JourneyHeroCard({ trip }) {
  const schedule = trip.schedule
  if (!schedule) return null

  const passengers = trip.passengers?.length || 0

  return (
    <article className="ticket dash-hero">
      <div className="ticket-ribbon" aria-hidden="true" />

      <div className="dash-hero-inner">
        <header className="dash-hero-head">
          <div className="row wrap" style={{ gap: 8 }}>
            <TripStatusBadge status={tripStatus(trip)} />
            {trip.pnr ? <span className="badge">PNR {trip.pnr}</span> : null}
          </div>
          <span className="dash-countdown">{countdownLabel(schedule.departureTime)}</span>
        </header>

        <div className="stack-sm">
          <h2 className="dash-hero-route">
            <span>{schedule.originName}</span>
            <ArrowRight size={18} aria-hidden="true" />
            <span>{schedule.destinationName}</span>
          </h2>
          <p className="dash-hero-meta">
            <span className="row" style={{ gap: 5 }}>
              <CalendarDays size={13} aria-hidden="true" />
              {formatDate(schedule.departureTime, { weekday: true, withYear: true })}
            </span>
            <span className="dash-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{schedule.vehicleName}</span>
            <span className="dash-meta-sep" aria-hidden="true">
              ·
            </span>
            <span>{classLabel(trip.classType)}</span>
            <span className="dash-meta-sep" aria-hidden="true">
              ·
            </span>
            <span className="row" style={{ gap: 5 }}>
              <Users size={13} aria-hidden="true" />
              {passengers} passenger{passengers === 1 ? '' : 's'}
            </span>
          </p>
        </div>

        <div className="dash-timeline">
          <div className="dash-stop">
            <span className="dash-stop-time num">{formatTime(schedule.departureTime)}</span>
            <span className="dash-stop-code">{schedule.originCode}</span>
            <span className="dash-stop-name">{schedule.originName}</span>
          </div>

          <div className="dash-leg">
            <span className="dash-leg-label">{durationLabel(schedule.durationMinutes)}</span>
            <span className="rail" aria-hidden="true" />
            <span className="dash-leg-sub">departs {formatDate(schedule.departureTime, { weekday: true })}</span>
          </div>

          <div className="dash-stop dash-stop-end">
            <span className="dash-stop-time num">{formatTime(schedule.arrivalTime)}</span>
            <span className="dash-stop-code">{schedule.destinationCode}</span>
            <span className="dash-stop-name">{schedule.destinationName}</span>
          </div>
        </div>

        {trip.hotelBooking || trip.ottBundle || trip.cabConsent ? (
          <div className="dash-hero-extras">
            {trip.hotelBooking ? (
              <span className="badge badge-teal">
                <Hotel size={11} /> {trip.hotelBooking.hotel?.name || 'Hotel booked'}
              </span>
            ) : null}
            {trip.ottBundle ? (
              <span className="badge badge-gold">
                <Film size={11} /> {trip.ottBundle.bundleType} pass
              </span>
            ) : null}
            {trip.cabConsent ? (
              <span className="badge">
                <CarFront size={11} /> Cab on arrival
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <footer className="dash-hero-foot">
        <div className="dash-fare">
          <span className="dash-fare-amount">{formatINR(trip.totalAmount)}</span>
          <span className="tiny muted">
            {trip.schedule?.transportType === 'bus' ? 'bus fare' : 'train fare'}
          </span>
        </div>
        <Link className="btn btn-primary" to={`/trip/${trip.id}`}>
          View trip <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </footer>
    </article>
  )
}
