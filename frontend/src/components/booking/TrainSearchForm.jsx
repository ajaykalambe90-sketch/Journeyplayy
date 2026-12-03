import { ArrowLeftRight, Bus, Search, TrainFront } from 'lucide-react'
import { Select } from '../ui/Select'
import { STATIONS, MAX_PASSENGERS, TRANSPORT_TYPES, transportNoun } from '../../utils/constants'
import { todayISO } from '../../utils/dateHelpers'

const MODE_ICON = { train: TrainFront, bus: Bus }

export function TrainSearchForm({ value, onChange, onSubmit, errors = {}, compact = false }) {
  const set = (patch) => onChange({ ...value, ...patch })
  const transportType = value.transportType || 'train'
  const nounPlural = transportNoun(transportType, true)

  const swap = () =>
    set({
      origin: value.destination,
      destination: value.origin,
    })

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit?.()
  }

  return (
    <form onSubmit={handleSubmit} className="stack">
      <div className="mode-switch" role="radiogroup" aria-label="How are you travelling?">
        {TRANSPORT_TYPES.map((type) => {
          const Icon = MODE_ICON[type.value] || TrainFront
          const active = transportType === type.value
          return (
            <button
              key={type.value}
              type="button"
              role="radio"
              aria-checked={active}
              className={`mode-option ${active ? 'is-active' : ''}`.trim()}
              onClick={() => {
                if (active) return
                set({ transportType: type.value })
              }}
            >
              <Icon size={15} />
              {type.label}
            </button>
          )
        })}
      </div>

      <div className={`input-row from-to-row${compact ? ' is-compact' : ''}`}>
        <label className="field">
          <span className="label">From</span>
          <Select
            value={value.origin}
            onChange={(origin) => set({ origin })}
            aria-label="From station"
            aria-invalid={Boolean(errors.origin)}
            aria-describedby={errors.origin ? 'origin-error' : undefined}
          >
            <option value="">Select station</option>
            {STATIONS.map((station) => (
              <option key={station.code} value={station.code}>
                {station.name} ({station.code})
              </option>
            ))}
          </Select>
          {errors.origin ? (
            <span className="error-text" id="origin-error">
              {errors.origin}
            </span>
          ) : null}
        </label>

        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={swap}
          aria-label="Swap origin and destination"
          style={{ alignSelf: 'end', marginBottom: 2 }}
        >
          <ArrowLeftRight size={16} />
        </button>

        <label className="field">
          <span className="label">To</span>
          <Select
            value={value.destination}
            onChange={(destination) => set({ destination })}
            aria-label="To station"
            aria-invalid={Boolean(errors.destination)}
            aria-describedby={errors.destination ? 'destination-error' : undefined}
          >
            <option value="">Select station</option>
            {STATIONS.map((station) => (
              <option key={station.code} value={station.code}>
                {station.name} ({station.code})
              </option>
            ))}
          </Select>
          {errors.destination ? (
            <span className="error-text" id="destination-error">
              {errors.destination}
            </span>
          ) : null}
        </label>
      </div>

      <div className="input-row">
        <label className="field">
          <span className="label">Journey date</span>
          <input
            className="input"
            type="date"
            min={todayISO()}
            value={value.date}
            onChange={(event) => set({ date: event.target.value })}
            aria-invalid={Boolean(errors.date)}
          />
          {errors.date ? <span className="error-text">{errors.date}</span> : null}
        </label>

        <label className="field">
          <span className="label">Passengers</span>
          <Select
            value={value.passengers}
            onChange={(count) => set({ passengers: Number(count) })}
            aria-label="Passengers"
          >
            {Array.from({ length: MAX_PASSENGERS }).map((_, index) => (
              <option key={index + 1} value={index + 1}>
                {index + 1} passenger{index ? 's' : ''}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <button type="submit" className="btn btn-primary btn-lg btn-block">
        <Search size={17} />
        Search {nounPlural}
      </button>
      <p className="tiny muted">
        {transportType === 'bus'
          ? 'Private coaches run daily on five corridors. Fares are per seat, taxes shown at review.'
          : `Trains run daily on five corridors. Fares are per adult; children under 12 pay 50%, infants 10%.`}
      </p>
    </form>
  )
}
