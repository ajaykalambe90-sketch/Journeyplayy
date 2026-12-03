import { useEffect, useState } from 'react'
import { Play, Film, Clock3 } from 'lucide-react'
import { bundleLabel, contentPackLabel } from '../../utils/constants'
import { countdownLabel, formatDateTime, minutesBetween } from '../../utils/dateHelpers'

export function OTTPassWidget({ bundle, schedule, onStart, compact = false }) {
  const [, tick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 30000)
    return () => clearInterval(id)
  }, [])

  if (!bundle) {
    return (
      <div className="card card-pad">
        <h4 className="row" style={{ gap: 8 }}>
          <Film size={15} /> Entertainment
        </h4>
        <p className="small muted mt-1">
          No pass on this trip. Add one for the length of your journey — from ₹49.
        </p>
      </div>
    )
  }

  const state = bundle.status
  const total = bundle.durationMinutes || 1
  const startedAt = bundle.startedAt ? new Date(bundle.startedAt).getTime() : null
  const elapsed = startedAt ? Math.min(total, Math.max(0, (Date.now() - startedAt) / 60000)) : 0
  const percent = state === 'expired' ? 100 : startedAt ? Math.round((elapsed / total) * 100) : 0

  return (
    <div className="card card-pad stack-sm">
      <div className="row-between">
        <h4 className="row" style={{ gap: 8 }}>
          <Film size={15} /> {bundleLabel(bundle.bundleType)}
        </h4>
        <span
          className={`badge ${
            state === 'active' ? 'badge-ok' : state === 'expired' ? 'badge' : 'badge-teal'
          }`}
        >
          {state === 'active' ? 'Active' : state === 'expired' ? 'Expired' : 'Ready'}
        </span>
      </div>

      <p className="tiny muted">
        {contentPackLabel(bundle.contentPack)} · {Math.round(total / 60)}h pass
      </p>

      <div
        style={{ height: 6, borderRadius: 99, background: 'var(--cream-2)', overflow: 'hidden' }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="Pass time remaining"
      >
        <div
          style={{
            width: `${Math.max(3, 100 - percent)}%`,
            height: '100%',
            background: state === 'expired' ? 'var(--muted)' : 'linear-gradient(90deg, var(--teal), var(--gold))',
          }}
        />
      </div>

      <p className="small">
        {state === 'active' ? (
          <span className="row" style={{ gap: 6 }}>
            <Clock3 size={13} /> {countdownLabel(bundle.expiresAt)}
          </span>
        ) : state === 'expired' ? (
          'This pass has ended.'
        ) : schedule ? (
          `Unlocks at departure, ${formatDateTime(schedule.departureTime)}`
        ) : (
          'Unlocks when your journey starts.'
        )}
      </p>

      {!compact ? (
        <p className="tiny muted">
          {schedule
            ? `${minutesBetween(schedule.departureTime, schedule.arrivalTime)} minutes of journey + 2h buffer, then it stops.`
            : 'Runs for the length of the journey plus two hours.'}
        </p>
      ) : null}

      <button
        type="button"
        className="btn btn-sm btn-teal full"
        onClick={onStart}
        disabled={state === 'expired'}
      >
        <Play size={13} /> {state === 'active' ? 'Continue watching' : 'Open JourneyPlay'}
      </button>
    </div>
  )
}
