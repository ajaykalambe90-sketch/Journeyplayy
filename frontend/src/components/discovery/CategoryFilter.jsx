import { CATEGORIES } from '../../utils/constants'

export function CategoryFilter({ value, onChange, counts = {} }) {
  const items = [{ value: 'all', label: 'Everything' }, ...CATEGORIES]
  return (
    <div className="chip-row" role="group" aria-label="Filter by category">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="chip"
          aria-pressed={value === item.value}
          onClick={() => onChange(item.value)}
        >
          {item.label}
          {counts[item.value] ? <span className="tiny chip-count"> {counts[item.value]}</span> : null}
        </button>
      ))}
    </div>
  )
}
