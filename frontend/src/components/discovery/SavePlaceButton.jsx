import { Heart } from 'lucide-react'

export function SavePlaceButton({ saved, onToggle, disabled, label }) {
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={(event) => {
        event.stopPropagation()
        onToggle?.()
      }}
      disabled={disabled}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label || 'place'} from your trip` : `Save ${label || 'place'} to your trip`}
      style={saved ? { borderColor: 'var(--saffron)', color: 'var(--saffron-dark)' } : undefined}
      title={disabled ? 'Open this from a trip to save places' : undefined}
    >
      <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
      {saved ? 'Saved' : 'Save'}
    </button>
  )
}
