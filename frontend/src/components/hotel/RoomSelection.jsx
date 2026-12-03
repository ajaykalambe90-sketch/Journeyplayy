import { BedDouble, Users } from 'lucide-react'
import { formatINR } from '../../utils/priceHelpers'

export function RoomSelection({ hotel, value, onChange, nights = 1, rooms = 1 }) {
  if (!hotel) return null
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="label" style={{ marginBottom: 10 }}>
        Room type
      </legend>
      <div className="stack-sm" role="radiogroup" aria-label="Room type">
        {hotel.roomTypes.map((room) => {
          const checked = value === room.id
          const perNight = Math.round(hotel.pricePerNight * room.priceMultiplier)
          return (
            <label
              key={room.id}
              className={`card ${checked ? 'card-selected' : 'card-hover'}`}
              style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center', cursor: 'pointer' }}
            >
              <input
                type="radio"
                name="roomType"
                value={room.id}
                checked={checked}
                onChange={() => onChange(room.id)}
                style={{ accentColor: 'var(--saffron)' }}
              />
              <div className="grow">
                <div className="row-between">
                  <strong className="small">{room.name}</strong>
                  <span className="num strong">{formatINR(perNight)}</span>
                </div>
                <p className="tiny muted row" style={{ gap: 10 }}>
                  <span className="row" style={{ gap: 4 }}>
                    <BedDouble size={11} /> {room.bed}
                  </span>
                  <span className="row" style={{ gap: 4 }}>
                    <Users size={11} /> sleeps {room.capacity}
                  </span>
                </p>
              </div>
              <div className="right">
                <div className="tiny muted">{nights} × {rooms} room{rooms === 1 ? '' : 's'}</div>
                <div className="small num">{formatINR(perNight * nights * rooms)}</div>
              </div>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
