import { CarFront, Phone, Star, MapPin, Clock3 } from 'lucide-react'
import { formatINR } from '../../utils/priceHelpers'
import { formatDateTime } from '../../utils/dateHelpers'

const COPY = {
  consented: {
    label: 'Scheduled',
    tone: 'badge-teal',
    body: "We'll confirm the ride with a driver 24 hours before you arrive. Nothing is dispatched yet.",
  },
  confirmed: {
    label: 'Confirmed',
    tone: 'badge-ok',
    body: 'A driver will be assigned 15 minutes before your train arrives.',
  },
  driver_assigned: {
    label: 'Driver on the way',
    tone: 'badge-saffron',
    body: 'Your driver is heading to the pickup point. Call them from the number below.',
  },
  completed: { label: 'Completed', tone: 'badge', body: 'Ride finished — hope the journey was easy.' },
  cancelled: { label: 'Cancelled', tone: 'badge-danger', body: 'This cab was cancelled. Book one at the station instead.' },
}

export function CabTrackingWidget({ cab, onConfirm, confirming, loading }) {
  if (loading) {
    return (
      <div className="card card-pad">
        <div className="skeleton" style={{ height: 18, width: '50%' }} />
      </div>
    )
  }

  if (!cab) {
    return (
      <div className="card card-pad">
        <h4 className="row" style={{ gap: 8 }}>
          <CarFront size={15} /> No cab booked
        </h4>
        <p className="small muted mt-1">
          We can meet you at the platform on a future trip — consent is asked at booking.
        </p>
      </div>
    )
  }

  const meta = COPY[cab.status] || COPY.consented

  return (
    <div className="stack">
      <div className="card card-pad stack-sm">
        <div className="row-between">
          <h4 className="row" style={{ gap: 8 }}>
            <CarFront size={15} /> Cab on arrival
          </h4>
          <span className={`badge ${meta.tone}`}>{meta.label}</span>
        </div>
        <p className="small soft">{meta.body}</p>

        <div className="stack-sm small" style={{ marginTop: 4 }}>
          <div className="row-between">
            <span className="row muted" style={{ gap: 6 }}>
              <MapPin size={13} /> Pickup
            </span>
            <span className="right">{cab.pickupLocation}</span>
          </div>
          <div className="row-between">
            <span className="row muted" style={{ gap: 6 }}>
              <MapPin size={13} /> Drop
            </span>
            <span className="right">{cab.dropLocation}</span>
          </div>
          <div className="row-between">
            <span className="row muted" style={{ gap: 6 }}>
              <Clock3 size={13} /> Pickup time
            </span>
            <span>{formatDateTime(cab.pickupTime)}</span>
          </div>
          <div className="row-between">
            <span className="muted">Estimated fare</span>
            <span className="num">
              {formatINR(cab.estimatedFare)}
              {cab.actualFare ? ` · paid ${formatINR(cab.actualFare)}` : ''}
            </span>
          </div>
        </div>

        {cab.status === 'consented' ? (
          <div className="row wrap mt-2">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onConfirm(true)}
              disabled={confirming}
            >
              Confirm the cab now
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onConfirm(false)}
              disabled={confirming}
            >
              Withdraw consent
            </button>
          </div>
        ) : null}
      </div>

      {cab.driverDetails ? (
        <div className="card card-pad">
          <div className="row-between">
            <div className="row" style={{ gap: 10 }}>
              <span className="avatar">{cab.driverDetails.name.slice(0, 1)}</span>
              <div>
                <strong className="small">{cab.driverDetails.name}</strong>
                <p className="tiny muted">
                  {cab.driverDetails.vehicleModel} · {cab.driverDetails.vehicleNumber}
                </p>
              </div>
            </div>
            <span className="badge badge-gold">
              <Star size={10} fill="currentColor" /> {cab.driverDetails.rating}
            </span>
          </div>
          <a
            className="btn btn-ghost btn-sm full mt-2"
            href={`tel:${String(cab.driverDetails.phone).replace(/\s/g, '')}`}
          >
            <Phone size={13} /> {cab.driverDetails.phone}
          </a>
        </div>
      ) : null}
    </div>
  )
}
