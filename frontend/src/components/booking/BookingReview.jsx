import { Pencil, User, Phone, Film, CarFront, Bus, TrainFront } from 'lucide-react'
import { classLabel } from '../../utils/constants'
import { durationLabel, formatDate, formatTime, isLateArrival } from '../../utils/dateHelpers'
import { formatINR } from '../../utils/priceHelpers'

function Section({ title, icon, onEdit, children }) {
  return (
    <section className="card card-pad">
      <div className="row-between" style={{ marginBottom: 10 }}>
        <h4 className="row" style={{ gap: 8 }}>
          {icon}
          {title}
        </h4>
        {onEdit ? (
          <button type="button" className="btn btn-quiet btn-sm" onClick={onEdit}>
            <Pencil size={13} /> Edit
          </button>
        ) : null}
      </div>
      {children}
    </section>
  )
}

export function BookingReview({ train, classType, passengers, contact, ott, cab, fare, onEditStep }) {
  if (!train) return null
  const RideIcon = train.transportType === 'bus' ? Bus : TrainFront
  return (
    <div className="stack">
      <Section title="Journey" icon={<RideIcon size={16} />} onEdit={() => onEditStep?.('train')}>
        <div className="row-between wrap">
          <div>
            <strong>
              {train.vehicleName} · {train.vehicleNumber}
            </strong>
            <p className="small soft">
              {formatDate(train.departureTime, { weekday: true, withYear: true })} ·{' '}
              {classLabel(classType)}
            </p>
          </div>
          <div className="right small">
            <div className="num strong">
              {formatTime(train.departureTime)} → {formatTime(train.arrivalTime)}
            </div>
            <div className="muted">
              {train.originCode} to {train.destinationCode} · {durationLabel(train.durationMinutes)}
            </div>
          </div>
        </div>
        {isLateArrival(formatTime(train.arrivalTime)) ? (
          <p className="tiny muted mt-2">
            Late arrival — we'll only suggest hotels that keep a 24-hour desk.
          </p>
        ) : null}
      </Section>

      <Section
        title={`Passengers (${passengers.length})`}
        icon={<User size={16} />}
        onEdit={() => onEditStep?.('passengers')}
      >
        <div className="stack-sm">
          {passengers.map((passenger, index) => {
            const row = fare?.breakdown?.[index]
            return (
              <div key={`${passenger.name}-${index}`} className="row-between small">
                <span>
                  <strong>{passenger.name}</strong>
                  <span className="muted">
                    {' '}
                    · {passenger.age} yrs · {passenger.gender} · {passenger.seatPreference}
                  </span>
                </span>
                <span className="num">{formatINR(row?.fare || 0)}</span>
              </div>
            )
          })}
        </div>
        <hr className="divider" style={{ margin: '10px 0' }} />
        <p className="small row" style={{ gap: 8 }}>
          <Phone size={14} className="muted" />
          {contact.phone} · {contact.email}
        </p>
      </Section>

      <Section title="Entertainment" icon={<Film size={16} />} onEdit={() => onEditStep?.('extras')}>
        {ott ? (
          <div className="row-between">
            <div>
              <strong className="small">{ott.name}</strong>
              <p className="tiny muted">
                Activated at departure, expires after your journey plus 2 hours.
              </p>
            </div>
            <span className="num strong">{formatINR(ott.price)}</span>
          </div>
        ) : (
          <p className="small muted">No pass added. You can add one after booking.</p>
        )}
        {ott ? (
          <p className="tiny muted mt-2">
            Payment for the pass is applied straight after your booking is paid — the backend only
            allows bundle selection on a paid booking.
          </p>
        ) : null}
      </Section>

      <Section title="Cab on arrival" icon={<CarFront size={16} />} onEdit={() => onEditStep?.('extras')}>
        {cab?.consent ? (
          <div className="stack-sm small">
            <div className="row-between">
              <span className="muted">Pickup</span>
              <span>{cab.pickup}</span>
            </div>
            <div className="row-between">
              <span className="muted">Drop</span>
              <span>{cab.drop}</span>
            </div>
            <p className="tiny muted">
              {cab.notify ? 'We will notify you 15 minutes before booking.' : 'Booked silently at arrival.'}{' '}
              Nothing is dispatched until you confirm.
            </p>
          </div>
        ) : (
          <p className="small muted">No cab consent. You can book one yourself at the station.</p>
        )}
      </Section>
    </div>
  )
}
