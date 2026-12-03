import { useMemo, useState } from 'react'
import { Compass, Bookmark, X, MapPin, SlidersHorizontal } from 'lucide-react'
import { CategoryFilter } from './CategoryFilter'
import { PlaceCard } from './PlaceCard'
import { PlaceDetailModal } from './PlaceDetailModal'
import { EmptyState, CardSkeleton } from '../ui/SkeletonLoader'
import { Select } from '../ui/Select'
import { useLocalDiscovery } from '../../hooks/useLocalDiscovery'
import { PRICE_LEVELS, CATEGORIES } from '../../utils/constants'
import { isOpenNow } from '../../utils/placeHelpers'

export function DiscoveryBoard({ city, bookingId, compact = false }) {
  const {
    recommendations,
    all,
    loading,
    error,
    filters,
    setFilters,
    savedPlaces,
    isSaved,
    toggleSave,
  } = useLocalDiscovery(city, bookingId)
  const [activePlace, setActivePlace] = useState(null)
  const [showSaved, setShowSaved] = useState(false)

  const counts = useMemo(
    () =>
      all.reduce((acc, place) => {
        acc[place.category] = (acc[place.category] || 0) + 1
        return acc
      }, {}),
    [all],
  )

  const openCount = useMemo(() => all.filter((p) => isOpenNow(p.openingHours)).length, [all])

  return (
    <div className="stack">
      <div className="row-between wrap" style={{ gap: 10 }}>
        <div>
          <p className="eyebrow">In {city}</p>
          <h2 style={{ fontSize: compact ? '1.3rem' : '1.7rem', marginTop: 2 }}>
            {loading ? 'Finding good places…' : `${recommendations.length} places worth your time`}
          </h2>
          {!loading ? (
            <p className="tiny muted">
              {openCount} open right now · sorted by rating, then distance from the station
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className={`btn btn-sm ${showSaved ? 'btn-teal' : 'btn-ghost'}`}
          onClick={() => setShowSaved((v) => !v)}
          aria-pressed={showSaved}
        >
          <Bookmark size={13} /> Saved ({savedPlaces.length})
        </button>
      </div>

      <CategoryFilter
        value={filters.category}
        onChange={(category) => setFilters({ ...filters, category })}
        counts={counts}
      />

      <div className="row wrap" style={{ gap: 8 }}>
        <span className="row tiny muted" style={{ gap: 5 }}>
          <SlidersHorizontal size={12} /> Budget
        </span>
        <button
          type="button"
          className="chip"
          aria-pressed={filters.budget === ''}
          onClick={() => setFilters({ ...filters, budget: '' })}
        >
          Any
        </button>
        {PRICE_LEVELS.map((level) => (
          <button
            key={level.value}
            type="button"
            className="chip"
            aria-pressed={filters.budget === level.value}
            onClick={() =>
              setFilters({ ...filters, budget: filters.budget === level.value ? '' : level.value })
            }
          >
            {level.label}
          </button>
        ))}

        <label className="chip" style={{ gap: 7 }}>
          <input
            type="checkbox"
            checked={filters.openNow}
            onChange={(event) => setFilters({ ...filters, openNow: event.target.checked })}
            style={{ accentColor: 'var(--teal)' }}
          />
          Open now
        </label>

        <div className="chip" style={{ gap: 4 }}>
          Within
          <Select
            className="select-inline"
            value={filters.maxDistance}
            onChange={(distance) => setFilters({ ...filters, maxDistance: Number(distance) })}
            aria-label="Maximum distance from the station"
          >
            {[2, 5, 12, 30].map((km) => (
              <option key={km} value={km}>
                {km} km
              </option>
            ))}
          </Select>
        </div>

        {(filters.category !== 'all' || filters.budget || filters.openNow || filters.maxDistance !== 12) ? (
          <button
            type="button"
            className="chip"
            onClick={() => setFilters({ category: 'all', budget: '', openNow: false, maxDistance: 12 })}
          >
            <X size={12} /> Clear
          </button>
        ) : null}
      </div>

      {showSaved ? (
        <section className="card card-pad stack-sm">
          <div className="row-between">
            <h4 className="row" style={{ gap: 8 }}>
              <Bookmark size={15} /> Saved for this trip
            </h4>
            <span className="tiny muted">{savedPlaces.length} place{savedPlaces.length === 1 ? '' : 's'}</span>
          </div>
          {savedPlaces.length ? (
            savedPlaces.map((saved) => (
              <div key={saved.placeId} className="row-between">
                <div>
                  <strong className="small">{saved.place.name}</strong>
                  <p className="tiny muted row" style={{ gap: 4 }}>
                    <MapPin size={11} /> {saved.place.address}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => toggleSave(saved.placeId)}
                >
                  Remove
                </button>
              </div>
            ))
          ) : (
            <p className="small muted">
              Nothing saved yet. Tap “Save” on a card and it lands here for the trip.
            </p>
          )}
        </section>
      ) : null}

      {error ? <p className="error-text">{error.message}</p> : null}

      {loading ? (
        <div className="grid-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : recommendations.length ? (
        <div className="grid-3">
          {recommendations.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              saved={isSaved(place.id)}
              onToggleSave={toggleSave}
              onOpen={setActivePlace}
              saveDisabled={!bookingId}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing fits those filters"
          body="Widen the distance, drop the budget filter, or turn off “open now”."
          icon={<Compass size={22} />}
          action={
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setFilters({ category: 'all', budget: '', openNow: false, maxDistance: 12 })}
            >
              Reset filters
            </button>
          }
        />
      )}

      {!bookingId ? (
        <p className="tiny muted">
          Open this from a trip to save places and build an itinerary.
        </p>
      ) : null}

      <PlaceDetailModal
        place={activePlace}
        open={Boolean(activePlace)}
        onClose={() => setActivePlace(null)}
        saved={activePlace ? isSaved(activePlace.id) : false}
        onToggleSave={toggleSave}
        saveDisabled={!bookingId}
      />
    </div>
  )
}

export const DISCOVERY_CATEGORIES = CATEGORIES
