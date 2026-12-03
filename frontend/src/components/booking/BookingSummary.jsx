import { Bus, TrainFront, Film, CarFront, Hotel } from 'lucide-react'
import { PriceBreakdown } from './PriceBreakdown'
import { classLabel } from '../../utils/constants'
import { durationLabel, formatDate, formatTime } from '../../utils/dateHelpers'

/** Sticky summary shown beside every step of the booking flow. */
export function BookingSummary({ train, classType, fare, ott, cab, hotel, children, title = 'Your booking' }) {
  const RideIcon = train?.transportType === 'bus' ? Bus : TrainFront
  return (
    <aside>
      <div className="card card-pad stack">
        <div>
          <p className="eyebrow">{title}</p>
          {train ? (
            <>
              <h3 style={{ fontSize: '1.2rem', marginTop: 4 }}>{train.destinationName}</h3>
              <p className="small soft">
                {formatDate(train.departureTime, { weekday: true })} · {train.vehicleName}
              </p>
            </>
          ) : (
            <p className="small muted mt-1">Pick a train or bus to see it here.</p>
          )}
        </div>

        {train ? (
          <>
            <div className="row" style={{ gap: 8 }}>
              <span className="badge">
                <RideIcon size={11} /> {classLabel(classType)}
              </span>
              <span className="badge">
                {formatTime(train.departureTime)} → {formatTime(train.arrivalTime)}
              </span>
            </div>
            <p className="tiny muted">
              {durationLabel(train.durationMinutes)} · arrives {formatDate(train.arrivalTime)}
            </p>
            <hr className="divider" />
          </>
        ) : null}

        <div className="stack-sm">
          {hotel ? (
            <div className="row small" style={{ gap: 8 }}>
              <Hotel size={14} className="muted" />
              <span className="grow">
                {hotel.hotel?.name}
                <span className="tiny muted" style={{ display: 'block' }}>
                  {hotel.nights} night{hotel.nights === 1 ? '' : 's'} · {hotel.roomType?.name}
                </span>
              </span>
            </div>
          ) : null}
          {ott ? (
            <div className="row small" style={{ gap: 8 }}>
              <Film size={14} className="muted" />
              <span className="grow">{ott.name}</span>
            </div>
          ) : null}
          {cab?.consent ? (
            <div className="row small" style={{ gap: 8 }}>
              <CarFront size={14} className="muted" />
              <span className="grow">Cab at arrival</span>
            </div>
          ) : null}
        </div>

        {fare ? (
          <>
            <hr className="divider-dashed" />
            <PriceBreakdown
              fare={fare}
              ott={ott}
              hotel={hotel}
              cab={cab?.consent ? cab : null}
              transportType={train?.transportType}
            />
          </>
        ) : null}

        {children ? <div className="stack-sm">{children}</div> : null}
      </div>
    </aside>
  )
}
