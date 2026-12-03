/* Small presentation helpers for discovery cards. */

export const priceGlyph = (level) => (level === 'budget' ? '₹' : level === 'premium' ? '₹₹₹' : '₹₹')

export function isOpenNow(openingHours, now = new Date()) {
  if (!openingHours) return null
  if (openingHours.includes('24/7')) return true
  const minutesNow = now.getHours() * 60 + now.getMinutes()

  return openingHours
    .split(',')
    .map((window) => window.trim())
    .some((window) => {
      const [start, end] = window.split('-')
      if (!start || !end) return false
      const toMinutes = (t) => {
        const [h, m] = t.split(':').map(Number)
        return h * 60 + (m || 0)
      }
      const from = toMinutes(start)
      let to = toMinutes(end)
      if (to <= from) to += 24 * 60
      const adjusted = minutesNow < from ? minutesNow + 24 * 60 : minutesNow
      return adjusted >= from && adjusted <= to
    })
}

export function walkLabel(distanceKm) {
  if (distanceKm == null) return ''
  const minutes = Math.max(2, Math.round((distanceKm / 4.5) * 60))
  return `${distanceKm.toFixed(1)} km · ${minutes} min walk`
}

export const initials = (name) =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
