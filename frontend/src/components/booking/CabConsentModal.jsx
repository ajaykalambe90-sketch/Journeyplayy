import { useEffect, useState } from 'react'
import { CarFront, ShieldCheck } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { formatINR } from '../../utils/priceHelpers'
import { formatTime } from '../../utils/dateHelpers'

export function CabConsentModal({ open, onClose, onAllow, train, estimate, defaults }) {
  const [pickup, setPickup] = useState(defaults?.pickup || '')
  const [drop, setDrop] = useState(defaults?.drop || '')
  const [notify, setNotify] = useState(defaults?.notify ?? true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setPickup(defaults?.pickup || '')
    setDrop(defaults?.drop || '')
    setNotify(defaults?.notify ?? true)
    setError('')
  }, [open, defaults?.pickup, defaults?.drop, defaults?.notify])

  const submit = () => {
    if (!pickup.trim()) return setError('Add a pickup point so the driver can find you')
    if (!drop.trim()) return setError('Add where you want to be dropped')
    onAllow({ consent: true, pickup: pickup.trim(), drop: drop.trim(), notify })
  }

  const low = estimate?.estimatedFare ?? 220
  const high = Math.round(low * 1.35)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Let us book a cab when you arrive?"
      description="Nothing is booked without this consent, and you can withdraw it any time before the ride is confirmed."
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Skip — I'll arrange it
          </button>
          <button type="button" className="btn btn-primary" onClick={submit}>
            <CarFront size={16} /> Allow cab booking
          </button>
        </>
      }
    >
      <div className="stack">
        <div className="pill-note teal">
          <ShieldCheck size={18} style={{ flex: 'none', marginTop: 1 }} />
          <span>
            We book a cab to your hotel when{' '}
            <strong>{train?.vehicleName || 'your ride'}</strong> reaches{' '}
            <strong>{train?.destinationName}</strong> at{' '}
            <strong>{train ? formatTime(train.arrivalTime) : 'your arrival time'}</strong>. You see the
            fare before anything is confirmed.
          </span>
        </div>

        <div className="card card-pad" style={{ background: 'var(--cream)' }}>
          <div className="row-between">
            <span className="small soft">Estimated fare</span>
            <strong className="num">
              {formatINR(low)} – {formatINR(high)}
            </strong>
          </div>
          <div className="row-between mt-1">
            <span className="small soft">Distance</span>
            <span className="small num">≈ {estimate?.distanceKm ?? 8} km</span>
          </div>
          <div className="row-between mt-1">
            <span className="small soft">Payable</span>
            <span className="small">To the driver, at the end of the ride</span>
          </div>
        </div>

        <label className="field">
          <span className="label">Pickup</span>
          <input
            className="input"
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            placeholder="Station exit, platform 1"
          />
        </label>

        <label className="field">
          <span className="label">Drop</span>
          <input
            className="input"
            value={drop}
            onChange={(event) => setDrop(event.target.value)}
            placeholder="Hotel name and address"
          />
          <span className="hint">
            Booking a hotel later updates this automatically.
          </span>
        </label>

        <label className="switch">
          <input
            type="checkbox"
            checked={notify}
            onChange={(event) => setNotify(event.target.checked)}
          />
          <span className="switch-track" aria-hidden="true" />
          <span>
            <strong className="small">Notify me 15 minutes before booking</strong>
            <span className="tiny muted" style={{ display: 'block' }}>
              A nudge on your phone; the cab is still only booked with your consent.
            </span>
          </span>
        </label>

        {error ? <p className="error-text">{error}</p> : null}
      </div>
    </Modal>
  )
}
