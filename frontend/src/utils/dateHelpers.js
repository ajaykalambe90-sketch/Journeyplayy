/* Date/time formatting without a date library. All ISO strings are local-time based. */

const DAY = 86400000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const pad = (n) => String(n).padStart(2, '0')

/** Today as YYYY-MM-DD (local, not UTC — <input type="date"> semantics). */
export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(dateISO, days) {
  const d = dateISO ? new Date(`${dateISO}T00:00:00`) : new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISO(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

/** "16:25" → Date on the given YYYY-MM-DD, offset by days. */
export function atTime(dateISO, time, dayOffset = 0) {
  const [h, m] = String(time || '00:00').split(':').map(Number)
  const d = new Date(`${dateISO}T00:00:00`)
  d.setDate(d.getDate() + dayOffset)
  d.setHours(h || 0, m || 0, 0, 0)
  return d
}

export function formatTime(value) {
  const d = typeof value === 'string' && !value.includes('T') ? null : parseISO(value)
  if (!d) return value || ''
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatDate(value, { withYear = false, weekday = false } = {}) {
  const d = parseISO(value)
  if (!d) return ''
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ''}`
  return weekday ? `${DAYS[d.getDay()].slice(0, 3)}, ${base}` : base
}

export function formatDateTime(value) {
  const d = parseISO(value)
  if (!d) return ''
  return `${formatDate(value, { weekday: true })} · ${formatTime(value)}`
}

export function weekdayName(value) {
  const d = parseISO(value)
  return d ? DAYS[d.getDay()] : ''
}

export function minutesBetween(a, b) {
  const start = parseISO(a)
  const end = parseISO(b)
  if (!start || !end) return 0
  return Math.round((end - start) / 60000)
}

export function durationLabel(minutes) {
  const total = Math.max(0, Math.round(minutes || 0))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (!h) return `${m}m`
  return m ? `${h}h ${m}m` : `${h}h`
}

export function nightsBetween(checkIn, checkOut) {
  const a = parseISO(checkIn)
  const b = parseISO(checkOut)
  if (!a || !b) return 1
  return Math.max(1, Math.round((b - a) / DAY))
}

/** Backend rule: arrival hour >= 22 or < 6 counts as a late arrival. */
export function isLateArrival(timeValue) {
  const hour = Number(String(timeValue || '').split(':')[0])
  if (Number.isNaN(hour)) return false
  return hour >= 22 || hour < 6
}

export function isSameDay(a, b) {
  return toISODate(new Date(a)) === toISODate(new Date(b))
}

export function daysUntil(value) {
  const d = parseISO(value)
  if (!d) return 0
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const target = new Date(d)
  target.setHours(0, 0, 0, 0)
  return Math.round((target - start) / DAY)
}

/** Human countdown for an OTT pass: "2h 14m left". */
export function countdownLabel(expiresAt) {
  const end = parseISO(expiresAt)
  if (!end) return 'Not started'
  const ms = end - Date.now()
  if (ms <= 0) return 'Expired'
  const mins = Math.floor(ms / 60000)
  if (mins < 60) return `${mins} min left`
  return `${Math.floor(mins / 60)}h ${mins % 60}m left`
}

/** "2026-03-04" → "4 Mar 2026" for long-form copy. */
export const longDate = (iso) => formatDate(iso, { withYear: true, weekday: true })
