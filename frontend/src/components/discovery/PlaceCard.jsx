import { Star, Clock3 } from 'lucide-react'
import { categoryLabel } from '../../utils/constants'
import { isOpenNow, priceGlyph } from '../../utils/placeHelpers'
import { DistanceBadge } from './DistanceBadge'
import { SavePlaceButton } from './SavePlaceButton'

export function PlaceCard({ place, saved, onToggleSave, onOpen, saveDisabled }) {
  const open = isOpenNow(place.openingHours)
  return (
    <article
      className="card card-hover"
      style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
    >
      <button
        type="button"
        onClick={() => onOpen(place)}
        className="photo"
        style={{ height: 138, border: 0, padding: 0, cursor: 'pointer' }}
        aria-label={`Open details for ${place.name}`}
      >
        {place.imageUrl ? (
          <img src={place.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="photo-mono">{place.name.slice(0, 1)}</div>
        )}
        <span className="photo-tag">
          {open === null ? null : (
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: open ? 'var(--ok)' : 'var(--danger)',
                display: 'inline-block',
              }}
            />
          )}
          {open === null ? 'Hours vary' : open ? 'Open now' : 'Closed now'}
        </span>
      </button>

      <div className="card-pad stack-sm grow">
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <p className="eyebrow" style={{ fontSize: '0.68rem' }}>
              {categoryLabel(place.category)}
            </p>
            <h3 style={{ fontSize: '1.05rem', marginTop: 2 }}>{place.name}</h3>
          </div>
          <span className="badge badge-gold">
            <Star size={11} fill="currentColor" /> {place.rating.toFixed(1)}
          </span>
        </div>

        <p className="small soft">{place.description}</p>

        <div className="row wrap" style={{ gap: 6 }}>
          <DistanceBadge km={place.distanceFromStation} from="the station" />
          <span className="badge">{priceGlyph(place.priceLevel)}</span>
          <span className="badge">
            <Clock3 size={10} /> {place.openingHours.replace(',', ' & ')}
          </span>
        </div>

        <div className="row-between mt-2">
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => onOpen(place)}>
            Details
          </button>
          <SavePlaceButton
            saved={saved}
            onToggle={() => onToggleSave(place.id)}
            disabled={saveDisabled}
            label={place.name}
          />
        </div>
      </div>
    </article>
  )
}
