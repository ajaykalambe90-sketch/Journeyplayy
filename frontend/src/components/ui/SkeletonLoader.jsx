import { Inbox } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { easeOut } from './motion'

export function SkeletonLoader({ lines = 3, height = 16, className = '' }) {
  return (
    <div className={`stack-sm ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton"
          style={{ height, width: index === lines - 1 ? '62%' : '100%' }}
        />
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="card card-pad stack" aria-hidden="true" style={{ minHeight: 220 }}>
      <div className="skeleton" style={{ height: 120, borderRadius: 12 }} />
      <div className="skeleton" style={{ height: 18, width: '55%' }} />
      <div className="skeleton" style={{ height: 14, width: '80%' }} />
      <div className="skeleton" style={{ height: 14, width: '40%' }} />
    </div>
  )
}

/** Mirrors the dashboard's KPI row, hero and sidebar so the load feels settled. */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your dashboard">
      <div className="dash-stats" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div className="dash-stat" key={i}>
            <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 12, flex: 'none' }} />
            <div className="stack-sm grow">
              <div className="skeleton" style={{ height: 20, width: '52%' }} />
              <div className="skeleton" style={{ height: 11, width: '78%' }} />
            </div>
          </div>
        ))}
      </div>
      <div className="sidebar-layout">
        <div className="stack-lg">
          <div className="card card-pad stack" aria-hidden="true">
            <div className="skeleton" style={{ height: 14, width: 120 }} />
            <div className="skeleton" style={{ height: 30, width: '58%' }} />
            <div className="skeleton" style={{ height: 76, borderRadius: 12 }} />
            <div className="skeleton" style={{ height: 14, width: '44%' }} />
          </div>
          <div className="card card-pad stack-sm" aria-hidden="true">
            <div className="skeleton" style={{ height: 14, width: 110 }} />
            {[0, 1, 2].map((i) => (
              <div className="skeleton" key={i} style={{ height: 44, borderRadius: 10 }} />
            ))}
          </div>
        </div>
        <div className="stack" aria-hidden="true">
          <div className="card card-pad stack-sm">
            <div className="skeleton" style={{ height: 12, width: 90 }} />
            <div className="skeleton" style={{ height: 150, borderRadius: 12 }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export function EmptyState({ title, body, action, icon }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="empty"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut }}
    >
      <div className="empty-icon">{icon || <Inbox size={22} />}</div>
      <h3 style={{ fontSize: '1.15rem' }}>{title}</h3>
      {body ? <p className="small soft mt-1">{body}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </motion.div>
  )
}
