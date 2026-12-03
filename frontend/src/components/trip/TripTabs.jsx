import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { TRIP_TABS } from '../../utils/constants'
import { spring } from '../ui/motion'

export function TripTabs({ active, onChange, transportType = 'train' }) {
  const refs = useRef({})
  const reduce = useReducedMotion()

  const onKeyDown = (event, index) => {
    const last = TRIP_TABS.length - 1
    let next = null
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1
    if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = last
    if (next === null) return
    event.preventDefault()
    const key = TRIP_TABS[next].key
    onChange(key)
    refs.current[key]?.focus()
  }

  return (
    <div className="tabs" role="tablist" aria-label="Trip sections">
      {TRIP_TABS.map((tab, index) => (
        <button
          key={tab.key}
          ref={(node) => {
            refs.current[tab.key] = node
          }}
          type="button"
          role="tab"
          id={`tab-${tab.key}`}
          aria-selected={active === tab.key}
          aria-controls={`panel-${tab.key}`}
          tabIndex={active === tab.key ? 0 : -1}
          className="tab"
          onClick={() => onChange(tab.key)}
          onKeyDown={(event) => onKeyDown(event, index)}
        >
          {tab.key === 'train' && transportType === 'bus' ? 'Bus' : tab.label}
          {active === tab.key ? (
            <motion.span
              layoutId="trip-tab-underline"
              className="tab-underline"
              transition={reduce ? { duration: 0 } : spring}
              aria-hidden="true"
            />
          ) : null}
        </button>
      ))}
    </div>
  )
}
