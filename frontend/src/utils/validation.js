/* Form validation that mirrors the zod rules on the backend. */

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim())

/** Backend: /^\+?[1-9]\d{1,14}$/ — we require 10 digits for Indian numbers. */
export const isPhone = (v) => /^\+?[1-9]\d{9,14}$/.test(String(v || '').replace(/[\s-]/g, ''))

export const isISODate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))
export const isHHMM = (v) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(String(v || ''))

export function required(value, label) {
  return String(value ?? '').trim() ? null : `${label} is required`
}

export function validateSearch({ origin, destination, date }) {
  const errors = {}
  if (!origin) errors.origin = 'Choose a boarding station'
  if (!destination) errors.destination = 'Choose a destination'
  if (origin && destination && origin === destination) errors.destination = 'Origin and destination must differ'
  if (!date) errors.date = 'Pick a journey date'
  return errors
}

export function validatePassengers(passengers = [], { expect = 1 } = {}) {
  const errors = {}
  if (!passengers.length) errors._form = 'Add at least one passenger'
  if (passengers.length !== expect) errors._form = `${expect} passenger${expect > 1 ? 's' : ''} needed`
  passengers.forEach((p, i) => {
    const e = {}
    if (!String(p.name || '').trim()) e.name = 'Name is required'
    else if (String(p.name).trim().length < 2) e.name = 'Enter the full name'
    const age = Number(p.age)
    if (!p.age) e.age = 'Age is required'
    else if (!Number.isInteger(age) || age < 1 || age > 120) e.age = 'Age must be 1–120'
    if (!p.gender) e.gender = 'Select a gender'
    if (p.idNumber && String(p.idNumber).trim().length < 4) e.idNumber = 'ID looks too short'
    if (Object.keys(e).length) errors[i] = e
  })
  return errors
}

export function validateContact({ contactPhone, contactEmail }) {
  const errors = {}
  if (!contactPhone) errors.contactPhone = 'Phone number is required'
  else if (!isPhone(contactPhone)) errors.contactPhone = 'Enter a valid phone number'
  if (!contactEmail) errors.contactEmail = 'Email is required'
  else if (!isEmail(contactEmail)) errors.contactEmail = 'Enter a valid email'
  return errors
}

export function validateGuest({ name, phone, email }) {
  const errors = {}
  if (!String(name || '').trim()) errors.name = 'Lead guest name is required'
  if (!phone) errors.phone = 'Phone is required'
  else if (!isPhone(phone)) errors.phone = 'Enter a valid phone'
  if (email && !isEmail(email)) errors.email = 'Enter a valid email'
  return errors
}

export function validateAuth({ name, email, password }, mode = 'login') {
  const errors = {}
  if (mode === 'register' && String(name || '').trim().length < 2) errors.name = 'Name must be at least 2 characters'
  if (!isEmail(email)) errors.email = 'Enter a valid email'
  if (!password) errors.password = 'Password is required'
  else if (mode === 'register' && String(password).length < 8) errors.password = 'Use at least 8 characters'
  return errors
}

export const hasErrors = (errors) => Object.keys(errors || {}).length > 0
