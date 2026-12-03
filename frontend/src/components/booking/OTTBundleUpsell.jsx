import { Check, Clock3, Film, Sparkles } from 'lucide-react'
import { bundleList } from '../../services/api'
import { formatINR } from '../../utils/priceHelpers'
import { durationLabel } from '../../utils/dateHelpers'
import { useOttCatalog } from '../../hooks/useOttCatalog'

/*
  Pay-per-journey viewing, not a monthly subscription. Packs shorter than the
  journey are hidden (they would expire mid-route); "Full trip" stays available.
*/
export function OTTBundleUpsell({ journeyMinutes, value, onChange, compact = false }) {
  const { packs } = useOttCatalog()
  const all = bundleList(journeyMinutes, packs)
  const fitting = all.filter((b) => b.bundleType === 'full_trip' || b.durationMinutes >= journeyMinutes)
  const recommended = fitting
    .filter((b) => b.bundleType !== 'full_trip')
    .sort((a, b) => a.durationMinutes - b.durationMinutes)[0]

  const selected = value?.bundleType
  const selectedPack = value?.contentPack || 'mixed'

  return (
    <section className="stack" aria-labelledby="ott-heading">
      <div className="row-between wrap">
        <div>
          <p className="eyebrow">Entertainment for your journey</p>
          <h3 id="ott-heading" style={{ marginTop: 4 }}>
            Watch for exactly as long as you travel
          </h3>
        </div>
        <span className="badge badge-teal">
          <Clock3 size={12} /> {durationLabel(journeyMinutes)} journey
        </span>
      </div>
      <p className="small soft">
        One payment, no subscription, no renewal. Your pass switches on at departure and stops
        after the buffer — not a month later.
      </p>

      <div className={compact ? 'stack-sm' : 'stack'}>
        {fitting.map((bundle) => {
          const isSelected = selected === bundle.bundleType
          const isRecommended = recommended?.bundleType === bundle.bundleType
          return (
            <div key={bundle.bundleType} className="stack-sm">
              <button
                type="button"
                onClick={() =>
                  onChange(isSelected ? null : { ...bundle, contentPack: selectedPack })
                }
                aria-pressed={isSelected}
                className={`card card-pad ${isSelected ? 'card-selected' : 'card-hover'}`}
                style={{ textAlign: 'left', cursor: 'pointer', width: '100%', position: 'relative' }}
              >
                <div className="row-between wrap" style={{ gap: 8 }}>
                  <div className="row" style={{ gap: 8 }}>
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 9,
                        display: 'grid',
                        placeItems: 'center',
                        background: isSelected ? 'var(--saffron)' : 'var(--saffron-soft)',
                        color: isSelected ? '#fff' : 'var(--saffron-dark)',
                        flex: 'none',
                      }}
                    >
                      {isSelected ? <Check size={16} /> : <Film size={15} />}
                    </span>
                    <div>
                      <strong style={{ fontSize: '0.95rem' }}>{bundle.name}</strong>
                      <div className="tiny muted">
                        {bundle.durationMinutes
                          ? `Covers ${durationLabel(bundle.durationMinutes)}`
                          : 'Covers the whole journey + buffer'}
                      </div>
                    </div>
                  </div>
                  <div className="right">
                    <div className="num strong">{formatINR(bundle.price)}</div>
                    <div className="tiny muted">one-time</div>
                  </div>
                </div>
                {!compact ? <p className="tiny soft mt-2">{bundle.blurb}</p> : null}
                {isRecommended ? (
                  <span className="badge badge-gold" style={{ position: 'absolute', top: 10, right: 10 }}>
                    <Sparkles size={11} /> Best fit
                  </span>
                ) : null}
              </button>

              {isSelected ? (
                <div className="card card-pad" style={{ background: 'var(--cream)' }}>
                  <span className="label">Choose what you feel like watching</span>
                  <div className="chip-row mt-2">
                    {packs.map((pack) => (
                      <button
                        key={pack.id}
                        type="button"
                        className="chip"
                        aria-pressed={selectedPack === pack.id}
                        onClick={() => onChange({ ...bundle, contentPack: pack.id })}
                      >
                        {pack.name}
                        {pack.videoCount ? ` · ${pack.videoCount}` : ''}
                      </button>
                    ))}
                  </div>
                  <p className="tiny muted mt-2">
                    {(() => {
                      const pack = packs.find((p) => p.id === selectedPack)
                      if (!pack) return null
                      if (!pack.videoCount) return pack.description
                      const runtime = durationLabel(pack.totalMinutes)
                      const titles = (pack.sampleVideos || []).map((video) => video.title).join(', ')
                      return `${pack.videoCount} titles · ${runtime}${titles ? ` — ${titles}` : ''}`
                    })()}
                  </p>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>

      {selected ? (
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => onChange(null)}>
          No entertainment, thanks
        </button>
      ) : (
        <p className="tiny muted">Skip this step and you can still add a pass after booking.</p>
      )}
    </section>
  )
}
