import { Link } from 'react-router-dom'
import { TrainFront, Bus, Hotel, Film, CarFront, ArrowRight, CalendarDays } from 'lucide-react'
import { TripStatusBadge, tripStatus } from './TripStatusBadge'
import { classLabel } from '../../utils/constants'
import { durationLabel, formatDate, formatTime } from '../../utils/dateHelpers'
import { formatINR } from '../../utils/priceHelpers'

export function TripCard({ trip }) {
  const status = tripStatus(trip)
  const schedule = trip.schedule
  if (!schedule) return null

  return (
    <article className="ticket card-hover">
      <div className="ticket-ribbon" aria-hidden="true" />
      <div className="card-pad stack-sm" style={{ paddingLeft: 24 }}>
        <div className="row-between wrap">
          <div className="row" style={{ gap: 8 }}>
            <TripStatusBadge status={status} />
            {trip.pnr ? <span className="badge">PNR {trip.pnr}</span> : null}
          </div>
          <span className="tiny muted row" style={{ gap: 5 }}>
            <CalendarDays size={12} /> {formatDate(schedule.departureTime, { weekday: true, withYear: true })}
          </span>
        </div>

        <div className="journey">
          <div className="station">
            <div className="station-time num">{formatTime(schedule.departureTime)}</div>
            <div className="station-code">{schedule.originCode}</div>
          </div>
          <div>
            <div className="rail" />
            <div className="tiny muted text-center">{durationLabel(schedule.durationMinutes)}</div>
          </div>
          <div className="station right">
            <div className="station-time num">{formatTime(schedule.arrivalTime)}</div>
            <div className="station-code">{schedule.destinationCode}</div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1.1rem' }}>{schedule.destinationName}</h3>
          <p className="tiny muted">
            {schedule.vehicleName} · {classLabel(trip.classType)} ·{' '}
            {trip.passengers.length} passenger{trip.passengers.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="row wrap" style={{ gap: 6 }}>
          {trip.hotelBooking ? (
            <span className="badge badge-teal">
              <Hotel size={11} /> {trip.hotelBooking.hotel?.name}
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

        <div className="row-between mt-2">
          <span className="small muted">
            {formatINR(trip.totalAmount)} {trip.schedule?.transportType === 'bus' ? 'bus fare' : 'train fare'}
          </span>
          <Link className="btn btn-sm btn-primary" to={`/trip/${trip.id}`}>
            View trip <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  )
}

/** Compact row for finished journeys — deliberately quieter than the hero card. */
export function TripRow({ trip }) {
  return (
    <Link to={`/trip/${trip.id}`} className="dash-past-row">
      <span className="dash-past-icon" aria-hidden="true">
        {trip.schedule?.transportType === 'bus' ? <Bus size={15} /> : <TrainFront size={15} />}
      </span>
      <span className="dash-past-main">
        <strong>{trip.schedule?.destinationName}</strong>
        <span className="tiny muted">
          {formatDate(trip.schedule?.departureTime, { weekday: true })} ·{' '}
          {formatTime(trip.schedule?.departureTime)}
          {trip.schedule?.originCode && trip.schedule?.destinationCode
            ? ` · ${trip.schedule.originCode} → ${trip.schedule.destinationCode}`
            : ''}
        </span>
      </span>
      <span className="dash-past-fare">{formatINR(trip.totalAmount)}</span>
      <TripStatusBadge trip={trip} />
      <ArrowRight size={14} className="dash-past-chevron" aria-hidden="true" />
    </Link>
  )
}
