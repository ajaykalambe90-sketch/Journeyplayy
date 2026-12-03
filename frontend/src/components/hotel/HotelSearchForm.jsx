import { Search } from 'lucide-react'
import { Select } from '../ui/Select'
import { STATIONS } from '../../utils/constants'
import { nightsBetween, todayISO } from '../../utils/dateHelpers'

export function HotelSearchForm({ value, onChange, onSubmit, lockedStation, lockNote, errors = {} }) {
  const set = (patch) => onChange({ ...value, ...patch })
  const nights = nightsBetween(value.checkIn, value.checkOut)

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.()
      }}
    >
      <div className="input-row">
        <label className="field">
          <span className="label">City / station</span>
          <Select
            value={value.stationCode}
            onChange={(stationCode) => set({ stationCode })}
            disabled={Boolean(lockedStation)}
            aria-label="City or station"
          >
            <option value="">Select a city</option>
            {STATIONS.map((station) => (
              <option key={station.code} value={station.code}>
                {station.city} — near {station.name}
              </option>
            ))}
          </Select>
          {lockNote ? <span className="hint">{lockNote}</span> : null}
          {errors.stationCode ? <span className="error-text">{errors.stationCode}</span> : null}
        </label>

        <label className="field">
          <span className="label">Check-in</span>
          <input
            className="input"
            type="date"
            min={todayISO()}
            value={value.checkIn}
            onChange={(event) => {
              const checkIn = event.target.value
              set({
                checkIn,
                checkOut:
                  value.checkOut && new Date(value.checkOut) > new Date(checkIn)
                    ? value.checkOut
                    : checkIn,
              })
            }}
          />
        </label>

        <label className="field">
          <span className="label">Check-out</span>
          <input
            className="input"
            type="date"
            min={value.checkIn || todayISO()}
            value={value.checkOut}
            onChange={(event) => set({ checkOut: event.target.value })}
          />
          <span className="hint">
            {nights} night{nights === 1 ? '' : 's'}
          </span>
        </label>
      </div>

      <div className="input-row">
        <label className="field">
          <span className="label">Guests</span>
          <Select
            value={value.guests}
            onChange={(guests) => set({ guests: Number(guests) })}
            aria-label="Guests"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n} guest{n === 1 ? '' : 's'}
              </option>
            ))}
          </Select>
        </label>
        <label className="field">
          <span className="label">Rooms</span>
          <Select
            value={value.rooms}
            onChange={(rooms) => set({ rooms: Number(rooms) })}
            aria-label="Rooms"
          >
            {[1, 2].map((n) => (
              <option key={n} value={n}>
                {n} room{n === 1 ? '' : 's'}
              </option>
            ))}
          </Select>
        </label>
        <label className="field">
          <span className="label">Max per night</span>
          <Select
            value={value.maxPrice}
            onChange={(maxPrice) => set({ maxPrice })}
            aria-label="Maximum price per night"
          >
            <option value="">Any budget</option>
            <option value="2500">Under ₹2,500</option>
            <option value="4000">Under ₹4,000</option>
            <option value="6000">Under ₹6,000</option>
          </Select>
        </label>
      </div>

      <button type="submit" className="btn btn-primary btn-block">
        <Search size={16} /> Find hotels
      </button>
    </form>
  )
}
