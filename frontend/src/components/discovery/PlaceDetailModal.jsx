import { MapPin, Star, Clock3, ExternalLink, Tag } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { categoryLabel } from '../../utils/constants'
import { isOpenNow, priceGlyph, walkLabel } from '../../utils/placeHelpers'
import { SavePlaceButton } from './SavePlaceButton'

export function PlaceDetailModal({ place, open, onClose, saved, onToggleSave, saveDisabled }) {
  if (!place) return null
  const openNow = isOpenNow(place.openingHours)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${place.name}, ${place.address}`,
  )}`

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={place.name}
      description={`${categoryLabel(place.category)} · ${place.address}`}
      width={620}
      footer={
        <>
          <SavePlaceButton
            saved={saved}
            onToggle={() => onToggleSave(place.id)}
            disabled={saveDisabled}
            label={place.name}
          />
          <a className="btn btn-primary" href={mapsUrl} target="_blank" rel="noreferrer">
            Open in Maps <ExternalLink size={14} />
          </a>
        </>
      }
    >
      <div className="stack">
        {place.imageUrl ? (
          <div className="photo" style={{ height: 200, borderRadius: 14, overflow: 'hidden' }}>
            <img src={place.imageUrl} alt="" />
          </div>
        ) : null}

        <div className="row wrap" style={{ gap: 8 }}>
          <span className="badge badge-gold">
            <Star size={11} fill="currentColor" /> {place.rating.toFixed(1)}
          </span>
          <span className="badge">{priceGlyph(place.priceLevel)}</span>
          <span className={`badge ${openNow ? 'badge-ok' : 'badge-danger'}`}>
            <Clock3 size={11} /> {openNow ? 'Open now' : 'Closed now'}
          </span>
        </div>

        <p className="small">{place.description}</p>

        <div className="card card-pad stack-sm" style={{ background: 'var(--cream)' }}>
          <div className="row-between small">
            <span className="row muted" style={{ gap: 6 }}>
              <Clock3 size={13} /> Hours
            </span>
            <span>{place.openingHours.replace(',', ' & ')}</span>
          </div>
          <div className="row-between small">
            <span className="row muted" style={{ gap: 6 }}>
              <MapPin size={13} /> From the station
            </span>
            <span>{walkLabel(place.distanceFromStation)}</span>
          </div>
          <div className="row-between small">
            <span className="row muted" style={{ gap: 6 }}>
              <Tag size={13} /> Good for
            </span>
            <span>{place.tags.join(', ')}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
