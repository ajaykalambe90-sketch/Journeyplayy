import { MapPin, Star, Clock3, Check, BedDouble } from 'lucide-react'
import { formatINR } from '../../utils/priceHelpers'
import { walkLabel } from '../../utils/placeHelpers'
import { CardSkeleton, EmptyState } from '../ui/SkeletonLoader'
import { formatTime } from '../../utils/dateHelpers'

export function HotelResultsList({
  hotels,
  loading,
  selectedId,
  onSelect,
  arrivalTime,
  lateArrival,
  autoFilled,
}) {
  if (loading) {
    return (
      <div className="grid-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  if (!hotels.length) {
    return (
      <EmptyState
        title="No rooms match that search"
        body="Loosen the budget, or try a different arrival window. Hotels with a 24-hour desk are the only ones shown for arrivals after 10 pm."
        icon={<BedDouble size={22} />}
      />
    )
  }

  return (
    <div className="stack">
      {autoFilled ? (
        <div className="pill-note teal">
          <Clock3 size={17} style={{ flex: 'none', marginTop: 1 }} />
          <span>
            Sorted for your arrival at <strong>{arrivalTime}</strong>.{' '}
            {lateArrival
              ? 'Only hotels that accept late check-in are showing.'
              : 'All of these hold your room from 1 pm.'}
          </span>
        </div>
      ) : null}

      <div className="grid-2">
        {hotels.map((hotel) => {
          const selected = selectedId === hotel.id
          return (
            <article
              key={hotel.id}
              className={`card card-hover ${selected ? 'card-selected' : ''}`}
              style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
            >
              <div className="photo" style={{ height: 150 }}>
                {hotel.image ? (
                  <img src={hotel.image} alt={`${hotel.name} in ${hotel.city}`} loading="lazy" />
                ) : (
                  <div className="photo-mono">{hotel.name.slice(0, 1)}</div>
                )}
                {hotel.acceptsLateArrival ? (
                  <span className="photo-tag">
                    <Clock3 size={11} /> 24h check-in
                  </span>
                ) : null}
                {selected ? (
                  <span className="photo-tag" style={{ left: 'auto', right: 10 }}>
                    <Check size={11} /> Selected
                  </span>
                ) : null}
              </div>

              <div className="card-pad stack-sm grow">
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1.08rem' }}>{hotel.name}</h3>
                  <span className="badge badge-gold">
                    <Star size={11} fill="currentColor" /> {hotel.rating.toFixed(1)}
                  </span>
                </div>

                <p className="tiny muted row" style={{ gap: 5 }}>
                  <MapPin size={12} /> {walkLabel(hotel.distanceKm)} from the station
                </p>
                <p className="small soft">{hotel.description}</p>

                <div className="row wrap" style={{ gap: 6 }}>
                  {hotel.amenities.slice(0, 3).map((amenity) => (
                    <span key={amenity} className="badge">
                      {amenity}
                    </span>
                  ))}
                </div>

                <div className="row-between mt-2">
                  <div>
                    <div className="num strong">{formatINR(hotel.pricePerNight)}</div>
                    <div className="tiny muted">per night · {hotel.nights} night{hotel.nights === 1 ? '' : 's'}</div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${selected ? 'btn-teal' : 'btn-primary'}`}
                    onClick={() => onSelect(hotel)}
                  >
                    {selected ? 'Selected' : 'Choose'}
                  </button>
                </div>
                <p className="tiny muted">
                  {formatINR(hotel.totalEstimatedPrice)} total · check-in {formatTime(`2026-01-01T${hotel.checkInTime}:00`)}
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
