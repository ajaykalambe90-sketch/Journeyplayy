/* Fare rules copied from train.service.js so the client and server agree. */

export const SERVICE_FEE = 50
export const TAX_RATE = 0.05

export function formatINR(amount) {
  const value = Number(amount) || 0
  return `₹${Math.round(value).toLocaleString('en-IN')}`
}

export function passengerCategory(age) {
  const n = Number(age)
  if (n <= 5) return 'infant'
  if (n <= 12) return 'child'
  if (n >= 60) return 'senior'
  return 'adult'
}

const CATEGORY_MULTIPLIER = { infant: 0.1, child: 0.5, senior: 0.9, adult: 1 }

/**
 * calculateFare(schedule, classType, passengers) → { baseFare, taxes, serviceFee, totalAmount, breakdown }
 * Same maths as the backend: per-passenger baseFare × class multiplier × age multiplier,
 * then 5% tax and a flat ₹50 service fee.
 */
export function calculateFare(schedule, classMultiplier, passengers = []) {
  const base = Number(schedule?.baseFare) || 0
  const breakdown = passengers.map((p) => {
    const category = passengerCategory(p.age)
    return {
      passenger: p.name,
      age: Number(p.age),
      category,
      fare: Math.round(base * classMultiplier * CATEGORY_MULTIPLIER[category]),
    }
  })
  const baseFare = breakdown.reduce((sum, p) => sum + p.fare, 0)
  const taxes = Math.round(baseFare * TAX_RATE)
  return {
    baseFare,
    taxes,
    serviceFee: SERVICE_FEE,
    totalAmount: baseFare + taxes + SERVICE_FEE,
    breakdown,
  }
}

export function sumPrices(items, pick = (x) => x.price) {
  return items.reduce((total, item) => total + (Number(pick(item)) || 0), 0)
}
