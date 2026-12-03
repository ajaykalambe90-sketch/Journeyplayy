import { Select } from '../ui/Select'
import { GENDERS, ID_TYPES, SEAT_PREFERENCES } from '../../utils/constants'

const blank = { name: '', age: '', gender: '', idType: '', idNumber: '', seatPreference: 'any' }

export function PassengerForm({ passengers, onChange, errors = {} }) {
  const update = (index, patch) => {
    onChange(passengers.map((p, i) => (i === index ? { ...p, ...patch } : p)))
  }

  const add = () => onChange([...passengers, { ...blank }])
  const remove = (index) => onChange(passengers.filter((_, i) => i !== index))

  return (
    <div className="stack">
      {errors._form ? <p className="error-text">{errors._form}</p> : null}

      {passengers.map((passenger, index) => {
        const rowErrors = errors[index] || {}
        return (
          <fieldset key={index} className="card card-pad" style={{ border: '1px solid var(--line)' }}>
            <legend
              className="row-between full"
              style={{ padding: '0 4px', marginBottom: 8, display: 'flex' }}
            >
              <strong style={{ fontSize: '0.92rem' }}>Passenger {index + 1}</strong>
              {passengers.length > 1 ? (
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={() => remove(index)}
                  aria-label={`Remove passenger ${index + 1}`}
                >
                  Remove
                </button>
              ) : null}
            </legend>

            <div className="stack-sm">
              <div className="input-row" style={{ gridTemplateColumns: '2fr 1fr' }}>
                <label className="field">
                  <span className="label">Full name</span>
                  <input
                    className="input"
                    value={passenger.name}
                    onChange={(event) => update(index, { name: event.target.value })}
                    placeholder="As printed on the ID"
                    autoComplete="name"
                    aria-invalid={Boolean(rowErrors.name)}
                  />
                  {rowErrors.name ? <span className="error-text">{rowErrors.name}</span> : null}
                </label>
                <label className="field">
                  <span className="label">Age</span>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    max="120"
                    value={passenger.age}
                    onChange={(event) => update(index, { age: event.target.value })}
                    aria-invalid={Boolean(rowErrors.age)}
                  />
                  {rowErrors.age ? <span className="error-text">{rowErrors.age}</span> : null}
                </label>
              </div>

              <div className="input-row">
                <label className="field">
                  <span className="label">Gender</span>
                  <Select
                    value={passenger.gender}
                    onChange={(gender) => update(index, { gender })}
                    aria-label={`Passenger ${index + 1} gender`}
                    aria-invalid={Boolean(rowErrors.gender)}
                  >
                    <option value="">Select</option>
                    {GENDERS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </Select>
                  {rowErrors.gender ? <span className="error-text">{rowErrors.gender}</span> : null}
                </label>

                <label className="field">
                  <span className="label">Seat preference</span>
                  <Select
                    value={passenger.seatPreference}
                    onChange={(seatPreference) => update(index, { seatPreference })}
                    aria-label={`Passenger ${index + 1} seat preference`}
                  >
                    {SEAT_PREFERENCES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                </label>
              </div>

              <details>
                <summary className="small soft" style={{ cursor: 'pointer' }}>
                  Add an ID (optional, speeds up verification)
                </summary>
                <div className="input-row mt-2">
                  <label className="field">
                    <span className="label">ID type</span>
                    <Select
                      value={passenger.idType}
                      onChange={(idType) => update(index, { idType })}
                      aria-label={`Passenger ${index + 1} ID type`}
                    >
                      <option value="">None</option>
                      {ID_TYPES.map((id) => (
                        <option key={id.value} value={id.value}>
                          {id.label}
                        </option>
                      ))}
                    </Select>
                  </label>
                  <label className="field">
                    <span className="label">ID number</span>
                    <input
                      className="input"
                      value={passenger.idNumber}
                      onChange={(event) => update(index, { idNumber: event.target.value })}
                      disabled={!passenger.idType}
                      aria-invalid={Boolean(rowErrors.idNumber)}
                    />
                    {rowErrors.idNumber ? <span className="error-text">{rowErrors.idNumber}</span> : null}
                  </label>
                </div>
              </details>
            </div>
          </fieldset>
        )
      })}

      <button type="button" className="btn btn-ghost" onClick={add}>
        + Add another passenger
      </button>
    </div>
  )
}

export { blank as blankPassenger }
