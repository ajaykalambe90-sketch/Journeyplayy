import { Bus, TrainFront, ArrowRight, Clock3 } from 'lucide-react'
import { durationLabel, formatTime, formatDate } from '../../utils/dateHelpers'
import { formatINR } from '../../utils/priceHelpers'
import { classLabel, transportNoun } from '../../utils/constants'
import { CardSkeleton, EmptyState } from '../ui/SkeletonLoader'

export function TrainResultsList({ trains, loading, selectedId, onSelect, date, transportType = 'train' }) {
  const isBus = transportType === 'bus'
  const Icon = isBus ? Bus : TrainFront
  const noun = transportNoun(transportType)
  const nounPlural = transportNoun(transportType, true)

  if (loading) {
    return (
      <div className="stack">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    )
  }

  if (!trains.length) {
    return (
      <EmptyState
        title={`No ${nounPlural} on this route yet`}
        body={`Try another date or a different pair of stations. We cover Delhi–Mumbai, Mumbai–Pune, Bengaluru–Chennai, Delhi–Jaipur and Delhi–Kolkata by ${noun}.`}
        icon={<Icon size={22} />}
      />
    )
  }

  return (
    <div className="stack" role="list" aria-label={`${nounPlural} on ${formatDate(date, { weekday: true })}`}>
      {trains.map((train) => {
        const selected = selectedId === train.id
        const cheapest = Math.min(...train.classes.map((c) => c.baseFare))
        return (
          <article
            key={train.id}
            role="listitem"
            className={`card card-pad card-hover ${selected ? 'card-selected' : ''}`}
          >
            <div className="row-between wrap">
              <div className="row" style={{ gap: 8 }}>
                <span className="badge badge-saffron">
                  <Icon size={12} /> {train.vehicleNumber}
                </span>
                <h4>{train.vehicleName}</h4>
              </div>
              <span className="tiny muted">{train.availableSeats} seats left</span>
            </div>

            <div className="journey mt-2">
              <div className="station">
                <div className="station-time num">{formatTime(train.departureTime)}</div>
                <div className="station-code">{train.originCode}</div>
                <div className="tiny muted">{train.originName}</div>
              </div>

              <div>
                <div className="rail" />
                <div className="tiny muted text-center">
                  <Clock3 size={11} style={{ verticalAlign: '-1px' }} /> {durationLabel(train.durationMinutes)}
                  {new Date(train.arrivalTime).getDate() !== new Date(train.departureTime).getDate()
                    ? ` · arrives ${formatDate(train.arrivalTime)}`
                    : ''}
                </div>
              </div>

              <div className="station right">
                <div className="station-time num">{formatTime(train.arrivalTime)}</div>
                <div className="station-code">{train.destinationCode}</div>
                <div className="tiny muted">{train.destinationName}</div>
              </div>
            </div>

            <hr className="divider" style={{ margin: '14px 0' }} />

            <div className="row-between wrap" style={{ gap: 12 }}>
              <div className="row wrap" style={{ gap: 6 }}>
                {train.classes.map((cls) => (
                  <span key={cls.classType} className="badge">
                    {classLabel(cls.classType)} · {formatINR(cls.baseFare)}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className={`btn ${selected ? 'btn-teal' : 'btn-primary'} btn-sm`}
                onClick={() => onSelect(train)}
                aria-pressed={selected}
              >
                {selected ? 'Selected' : 'Select'} <ArrowRight size={14} />
              </button>
            </div>
            <p className="tiny muted mt-1">
              From {formatINR(cheapest)} per adult · fares by {isBus ? 'seating class' : 'class'}
              {isBus ? ` · operated by ${train.operatorName}` : ''}
            </p>
          </article>
        )
      })}
    </div>
  )
}
