import { motion, useReducedMotion } from 'framer-motion'

/* One easing curve and one duration scale for the whole app, so page, tab and
   card motion feel like the same hand drew them. */
export const easeOut = [0.22, 0.61, 0.36, 1]
export const spring = { type: 'spring', stiffness: 420, damping: 38, mass: 0.7 }

/** Route-level cross-fade. App.jsx keys this by pathname. */
export function PageTransition({ children }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="route-page"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, transition: { duration: 0.24, ease: easeOut } }}
      exit={
        reduce
          ? { opacity: 0 }
          : { opacity: 0, y: -6, transition: { duration: 0.14, ease: 'easeIn' } }
      }
    >
      {children}
    </motion.div>
  )
}

/** Container that fades its <StaggerItem> children in one after another. */
export function Stagger({ children, className = '', delay = 0, step = 0.05 }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: step, delayChildren: delay } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '' }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 10 },
        show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: easeOut } },
      }}
    >
      {children}
    </motion.div>
  )
}

/** Panel swap used by tabbed pages: small lift, no horizontal movement. */
export function TabPanel({ panelKey, children, ...rest }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      key={panelKey}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, transition: { duration: 0.2, ease: easeOut } }}
      exit={
        reduce
          ? { opacity: 0 }
          : { opacity: 0, y: -6, transition: { duration: 0.12, ease: 'easeIn' } }
      }
      {...rest}
    >
      {children}
    </motion.div>
  )
}
