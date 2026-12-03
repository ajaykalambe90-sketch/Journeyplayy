import { formatINR } from '../../utils/priceHelpers'
import { classLabel } from '../../utils/constants'

export function ClassSelection({ train, value, onChange, transportType = 'train' }) {
  if (!train) return null
  const legend = transportType === 'bus' ? 'Seat class' : 'Travel class'
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="label" style={{ marginBottom: 10 }}>
        {legend}
      </legend>
      <div className="stack-sm" role="radiogroup" aria-label={legend}>
        {train.classes.map((cls) => {
          const checked = value === cls.classType
          return (
            <label
              key={cls.classType}
              className={`card ${checked ? 'card-selected' : 'card-hover'}`}
              style={{ padding: '14px 16px', cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'center' }}
            >
              <input
                type="radio"
                name="classType"
                value={cls.classType}
                checked={checked}
                onChange={() => onChange(cls.classType)}
                style={{ accentColor: 'var(--saffron)', width: 17, height: 17 }}
              />
              <div className="grow">
                <div className="row-between">
                  <strong style={{ fontSize: '0.95rem' }}>{classLabel(cls.classType)}</strong>
                  <span className="num strong">{formatINR(cls.baseFare)}</span>
                </div>
                <span className="tiny muted">
                  per adult · base fare, taxes and fees added at review
                </span>
              </div>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
