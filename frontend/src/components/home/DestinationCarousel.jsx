import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { easeOut } from '../ui/motion'

/* The station cities the backend actually seeds, so every link here lands on a
   guide that exists. */
const DESTINATIONS = [
  {
    city: 'Jaipur',
    code: 'JP',
    station: 'Jaipur Junction',
    image: '/images/dest-jaipur.jpg',
    note: 'Pink sandstone at first light, four and a half hours from Delhi — and a room held past midnight.',
  },
  {
    city: 'Mumbai',
    code: 'BCT',
    station: 'Mumbai Central',
    image: '/images/dest-mumbai.jpg',
    note: "Marine Drive's curve at blue hour, with a hotel desk that stays open for the late Rajdhani.",
  },
  {
    city: 'Kolkata',
    code: 'HWH',
    station: 'Howrah Junction',
    image: '/images/dest-kolkata.jpg',
    note: 'The Hooghly at dawn, and breakfast stalls a short walk from the ghats.',
  },
  {
    city: 'Chennai',
    code: 'MAS',
    station: 'MGR Chennai Central',
    image: '/images/dest-chennai.jpg',
    note: 'Marina Beach before the heat, catamarans still resting on the sand.',
  },
  {
    city: 'Bangalore',
    code: 'SBC',
    station: 'KSR Bengaluru',
    image: '/images/dest-bengaluru.jpg',
    note: "Lalbagh's glass house at sunrise — the coolest hour of a Bengaluru day.",
  },
]

const ROTATE_MS = 6000

export function DestinationCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const active = DESTINATIONS[index]

  useEffect(() => {
    if (reduce || paused) return undefined
    const id = window.setInterval(() => {
      if (document.hidden) return
      setIndex((current) => (current + 1) % DESTINATIONS.length)
    }, ROTATE_MS)
    return () => window.clearInterval(id)
  }, [reduce, paused])

  const step = (direction) =>
    setIndex((current) => (current + direction + DESTINATIONS.length) % DESTINATIONS.length)

  return (
    <section
      className="dest"
      aria-roledescription="carousel"
      aria-label="Station cities"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="dest-head">
        <div className="stack-sm">
          <p className="eyebrow">Station cities</p>
          <h2>Get off somewhere worth walking</h2>
        </div>
        <div className="dest-controls">
          <button
            type="button"
            className="dest-nav"
            onClick={() => step(-1)}
            aria-label="Previous destination"
          >
            <ChevronLeft size={17} />
          </button>
          <span className="tiny muted num">
            {String(index + 1).padStart(2, '0')} / {String(DESTINATIONS.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="dest-nav"
            onClick={() => step(1)}
            aria-label="Next destination"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      <div className="dest-body">
        <div className="dest-stage">
          {DESTINATIONS.map((item, i) => (
            <motion.img
              key={item.city}
              src={item.image}
              alt=""
              className="dest-photo"
              aria-hidden={i === index ? undefined : 'true'}
              initial={false}
              animate={{ opacity: i === index ? 1 : 0, scale: i === index ? 1 : 1.035 }}
              transition={{ duration: reduce ? 0 : 0.9, ease: easeOut }}
            />
          ))}
          <div className="dest-scrim" aria-hidden="true" />

          <div className="dest-caption">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.city}
                className="dest-caption-inner"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduce ? 0 : 0.35, ease: easeOut }}
              >
                <span className="dest-code">
                  {active.station} · {active.code}
                </span>
                <h3>{active.city}</h3>
                <p className="small">{active.note}</p>
                <Link className="btn btn-primary btn-sm" to={`/discover/${encodeURIComponent(active.city)}`}>
                  Plan this stop <ArrowRight size={13} />
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ul className="dest-list">
          {DESTINATIONS.map((item, i) => (
            <li key={item.city}>
              <button
                type="button"
                className={`dest-item ${i === index ? 'is-active' : ''}`.trim()}
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
              >
                <span className="dest-thumb" aria-hidden="true">
                  <img src={item.image} alt="" />
                </span>
                <span className="dest-item-text">
                  <strong>{item.city}</strong>
                  <em>{item.station}</em>
                </span>
                <span className="dest-item-code" aria-hidden="true">
                  {item.code}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
