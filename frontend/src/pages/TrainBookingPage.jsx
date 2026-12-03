import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CarFront, ShieldCheck, Pencil } from 'lucide-react'
import { StepProgress } from '../components/booking/StepProgress'
import { TrainSearchForm } from '../components/booking/TrainSearchForm'
import { TrainResultsList } from '../components/booking/TrainResultsList'
import { ClassSelection } from '../components/booking/ClassSelection'
import { PassengerForm, blankPassenger } from '../components/booking/PassengerForm'
import { OTTBundleUpsell } from '../components/booking/OTTBundleUpsell'
import { CabConsentModal } from '../components/booking/CabConsentModal'
import { BookingReview } from '../components/booking/BookingReview'
import { PaymentStep } from '../components/booking/PaymentStep'
import { BookingSummary } from '../components/booking/BookingSummary'
import { useBooking } from '../hooks/useBooking'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import * as api from '../services/api'
import { BOOKING_STEPS, transportNoun } from '../utils/constants'
import { addDays, formatDate, todayISO } from '../utils/dateHelpers'
import { calculateFare, formatINR } from '../utils/priceHelpers'
import { validateContact, validatePassengers, validateSearch } from '../utils/validation'

const defaultSearch = () => ({
  origin: 'NDLS',
  destination: 'BCT',
  date: addDays(todayISO(), 1),
  passengers: 2,
  transportType: 'train',
})

const searchFromParams = (params) => ({
  origin: params.get('origin') || defaultSearch().origin,
  destination: params.get('destination') || defaultSearch().destination,
  date: params.get('date') || defaultSearch().date,
  passengers: Number(params.get('passengers')) || 2,
  transportType: params.get('transportType') === 'bus' ? 'bus' : 'train',
})

export function TrainBookingPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()
  const { bookingData, updateStep, setTrain, setPassengers, setContact, setOtt, setCab, clearBooking } =
    useBooking()

  const [step, setStep] = useState('search')
  const [search, setSearch] = useState(() => searchFromParams(params))
  const [searchErrors, setSearchErrors] = useState({})
  const [trains, setTrains] = useState([])
  const [loading, setLoading] = useState(false)
  const [listError, setListError] = useState('')

  const [selected, setSelected] = useState(bookingData.train)
  const [passengers, setLocalPassengers] = useState(bookingData.passengers)
  const [contact, setLocalContact] = useState({
    phone: bookingData.contact.phone || user?.phone || '',
    email: bookingData.contact.email || user?.email || '',
  })
  const [passengerErrors, setPassengerErrors] = useState({})
  const [contactErrors, setContactErrors] = useState({})

  const [cabOpen, setCabOpen] = useState(false)
  const [cabEstimate, setCabEstimate] = useState(null)
  const [paying, setPaying] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const schedule = selected?.schedule || null
  const classType = selected?.classType || null
  const transportType = search.transportType === 'bus' ? 'bus' : 'train'
  const noun = transportNoun(transportType)
  const nounPlural = transportNoun(transportType, true)
  const steps = BOOKING_STEPS.map((entry) =>
    entry.key === 'train'
      ? { ...entry, label: transportType === 'bus' ? 'Bus' : 'Train' }
      : entry,
  )
  const multiplier = schedule?.classes?.find((c) => c.classType === classType)?.multiplier ?? 1

  const quote = useMemo(() => {
    if (!schedule || !classType) return null
    return calculateFare(schedule, multiplier, passengers)
  }, [schedule, classType, multiplier, passengers])

  const runSearch = async (override) => {
    const next = override || search
    const errors = validateSearch(next)
    setSearchErrors(errors)
    if (Object.keys(errors).length) return
    setLoading(true)
    setListError('')
    setStep('train')
    try {
      const results = await api.searchTrains(next)
      setTrains(results)
      if (!results.length) setListError(`No ${nounPlural} matched. Try another date or route.`)
    } catch (err) {
      setListError(err.message || 'Could not load trains')
      setTrains([])
    } finally {
      setLoading(false)
    }
  }

  // Deep links from the home page arrive with a query string; search immediately.
  useEffect(() => {
    runSearch(searchFromParams(params))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const chooseTrain = (train) => {
    const next = { schedule: train, classType: train.classes[0]?.classType || null }
    setSelected(next)
    setTrain(next)
  }

  const chooseClass = (nextClass) => {
    const next = { ...selected, classType: nextClass }
    setSelected(next)
    setTrain(next)
  }

  const goPassengers = () => {
    if (!classType) {
      setListError('Pick a class to continue')
      return
    }
    setListError('')
    const next = Array.from(
      { length: search.passengers },
      (_, index) => passengers[index] || { ...blankPassenger },
    )
    setLocalPassengers(next)
    setPassengers(next)
    setStep('passengers')
  }

  const goExtras = () => {
    const errors = validatePassengers(passengers, { expect: search.passengers })
    // validateContact expects the API field names, the form keeps phone/email.
    const contactIssues = validateContact({
      contactPhone: contact.phone,
      contactEmail: contact.email,
    })
    setPassengerErrors(errors)
    setContactErrors(contactIssues)
    if (Object.keys(errors).length || Object.keys(contactIssues).length) {
      toast.error('Check the passenger details highlighted in red')
      return
    }
    setContact(contact)
    setStep('extras')
  }

  const openCab = async () => {
    setCabOpen(true)
    const pickup = `${schedule.destinationName} (${schedule.destinationCode})`
    const drop = bookingData.cab.drop || `Hotel near ${schedule.destinationName}`
    try {
      const estimate = await api.estimateFare({ pickupLocation: pickup, dropLocation: drop })
      setCabEstimate(estimate)
    } catch {
      setCabEstimate({ estimatedFare: 260, distanceKm: 8 })
    }
  }

  const allowCab = ({ pickup, drop, notify }) => {
    setCab({ consent: true, notify, pickup, drop })
    setCabOpen(false)
    toast.toast('Cab consent saved — nothing is booked until you confirm')
  }

  const pay = async (method) => {
    setPaying(true)
    setPaymentError('')
    let created = null
    try {
      const { booking } = await api.createBooking({
        scheduleId: schedule.id,
        journeyDate: schedule.departureTime.slice(0, 10),
        classType,
        passengers,
        contactPhone: contact.phone,
        contactEmail: contact.email,
        cabConsent: bookingData.cab.consent,
        cabPickupLocation: bookingData.cab.consent ? bookingData.cab.pickup : '',
        cabDropLocation: bookingData.cab.consent ? bookingData.cab.drop : '',
      })
      created = booking
      await api.payBooking({ bookingId: booking.id, method })

      // OTT selection is only allowed on a paid booking (PAYMENT_REQUIRED otherwise).
      if (bookingData.ott) {
        try {
          await api.selectBundle({
            bookingId: booking.id,
            bundleType: bookingData.ott.bundleType,
            contentPack: bookingData.ott.contentPack,
          })
        } catch (err) {
          toast.error(`Train booked, but the OTT pass failed: ${err.message}`)
        }
      }

      if (bookingData.cab.consent) {
        try {
          await api.createCabConsent({
            travelBookingId: booking.id,
            consent: true,
            pickupLocation: bookingData.cab.pickup,
            dropLocation: bookingData.cab.drop,
          })
        } catch (err) {
          toast.error(`Train booked, but the cab consent failed: ${err.message}`)
        }
      }

      clearBooking()
      toast.toast('Paid — your ticket is confirmed')
      navigate(`/book/hotel/${booking.id}?new=1`)
    } catch (err) {
      if (created) {
        setPaymentError(
          `Payment confirmation failed (${err.message}). Your booking ${created.pnr || created.id} is saved — open My trips to retry.`,
        )
      } else {
        setPaymentError(err.message || 'Could not complete the booking')
      }
    } finally {
      setPaying(false)
    }
  }

  const stepIndex = BOOKING_STEPS.findIndex((s) => s.key === step)
  const goBack = () => {
    const previous = BOOKING_STEPS[Math.max(0, stepIndex - 1)]
    if (previous) setStep(previous.key)
  }

  return (
    <main className="page shell">
      <div className="stack-sm" style={{ marginBottom: 18 }}>
        <p className="eyebrow">Book a journey</p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)' }}>
          {schedule ? `${schedule.originName} to ${schedule.destinationName}` : 'Where are you headed?'}
        </h1>
        {schedule ? (
          <p className="small soft">
            {formatDate(schedule.departureTime, { weekday: true, withYear: true })} ·{' '}
            {schedule.vehicleName}
          </p>
        ) : null}
      </div>

      <div className="card card-pad" style={{ marginBottom: 22 }}>
        <StepProgress
          steps={steps}
          current={step}
          completed={steps.slice(0, Math.max(0, stepIndex)).map((s) => s.key)}
          onStepClick={(key) => {
            if (!schedule && key !== 'search') return
            setStep(key)
          }}
        />
      </div>

      <div className={schedule ? 'sidebar-layout' : ''}>
        <div className="stack">
          {step === 'search' ? (
            <section className="card card-pad stack">
              <h3>Search {nounPlural}</h3>
              <TrainSearchForm
                value={search}
                onChange={(next) => {
                  setSearch(next)
                  setSelected(null)
                  setTrain(null)
                }}
                onSubmit={() => runSearch()}
                errors={searchErrors}
              />
            </section>
          ) : null}

          {step === 'train' ? (
            <>
              <div className="row-between wrap">
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setStep('search')}>
                  <ArrowLeft size={14} /> Change search
                </button>
                <span className="tiny muted">
                  {trains.length} {trains.length === 1 ? noun : nounPlural} ·{' '}
                  {formatDate(search.date, { weekday: true })}
                </span>
              </div>

              <TrainResultsList
                trains={trains}
                loading={loading}
                selectedId={schedule?.id}
                onSelect={chooseTrain}
                date={search.date}
                transportType={transportType}
              />

              {listError ? <p className="error-text">{listError}</p> : null}

              {schedule ? (
                <section className="card card-pad stack">
                  <ClassSelection
                    train={schedule}
                    value={classType}
                    onChange={chooseClass}
                    transportType={transportType}
                  />
                  <button type="button" className="btn btn-primary btn-block" onClick={goPassengers}>
                    Continue to passengers <ArrowRight size={15} />
                  </button>
                </section>
              ) : null}
            </>
          ) : null}

          {step === 'passengers' ? (
            <>
              <button type="button" className="btn btn-quiet btn-sm" onClick={goBack} style={{ alignSelf: 'flex-start' }}>
                <ArrowLeft size={14} /> Back to {nounPlural}
              </button>

              <PassengerForm
                passengers={passengers}
                onChange={(next) => {
                  setLocalPassengers(next)
                  setPassengers(next)
                }}
                errors={passengerErrors}
              />

              <section className="card card-pad stack">
                <h4>Contact details</h4>
                <p className="tiny muted">Your ticket and any changes are sent here.</p>
                <div className="input-row">
                  <label className="field">
                    <span className="label">Phone</span>
                    <input
                      className="input"
                      value={contact.phone}
                      onChange={(event) => setLocalContact({ ...contact, phone: event.target.value })}
                      inputMode="tel"
                      aria-invalid={Boolean(contactErrors.contactPhone)}
                    />
                    {contactErrors.contactPhone ? (
                      <span className="error-text">{contactErrors.contactPhone}</span>
                    ) : null}
                  </label>
                  <label className="field">
                    <span className="label">Email</span>
                    <input
                      className="input"
                      type="email"
                      value={contact.email}
                      onChange={(event) => setLocalContact({ ...contact, email: event.target.value })}
                      aria-invalid={Boolean(contactErrors.contactEmail)}
                    />
                    {contactErrors.contactEmail ? (
                      <span className="error-text">{contactErrors.contactEmail}</span>
                    ) : null}
                  </label>
                </div>
                <button type="button" className="btn btn-primary btn-block" onClick={goExtras}>
                  Continue to extras <ArrowRight size={15} />
                </button>
              </section>
            </>
          ) : null}

          {step === 'extras' ? (
            <>
              <button type="button" className="btn btn-quiet btn-sm" onClick={goBack} style={{ alignSelf: 'flex-start' }}>
                <ArrowLeft size={14} /> Back to passengers
              </button>

              <section className="card card-pad">
                <OTTBundleUpsell
                  journeyMinutes={schedule.durationMinutes}
                  value={bookingData.ott}
                  onChange={(next) => setOtt(next)}
                />
              </section>

              <section className="card card-pad stack-sm">
                <div className="row-between">
                  <h4 className="row" style={{ gap: 8 }}>
                    <CarFront size={15} /> Cab at arrival
                  </h4>
                  <span className={`badge ${bookingData.cab.consent ? 'badge-teal' : ''}`}>
                    {bookingData.cab.consent ? 'Consent given' : 'Optional'}
                  </span>
                </div>

                {bookingData.cab.consent ? (
                  <div className="stack-sm">
                    <div className="row-between small">
                      <span className="muted">Pickup</span>
                      <span>{bookingData.cab.pickup}</span>
                    </div>
                    <div className="row-between small">
                      <span className="muted">Drop</span>
                      <span>{bookingData.cab.drop}</span>
                    </div>
                    <div className="row wrap mt-1">
                      <button type="button" className="btn btn-ghost btn-sm" onClick={openCab}>
                        <Pencil size={13} /> Edit consent
                      </button>
                      <button
                        type="button"
                        className="btn btn-quiet btn-sm"
                        onClick={() => setCab({ consent: false })}
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="small soft">
                      When your train reaches {schedule.destinationName} at{' '}
                      {schedule.arrivalTime.slice(11, 16)}, we can have a cab waiting. You'll see a
                      fare range and confirm before anything is dispatched.
                    </p>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={openCab}>
                      <ShieldCheck size={14} /> Set up a cab
                    </button>
                  </>
                )}
              </section>

              <button type="button" className="btn btn-primary btn-block" onClick={() => setStep('review')}>
                Review booking <ArrowRight size={15} />
              </button>
            </>
          ) : null}

          {step === 'review' ? (
            <>
              <button type="button" className="btn btn-quiet btn-sm" onClick={goBack} style={{ alignSelf: 'flex-start' }}>
                <ArrowLeft size={14} /> Back to extras
              </button>
              <BookingReview
                train={schedule}
                classType={classType}
                passengers={passengers}
                contact={contact}
                ott={bookingData.ott}
                cab={bookingData.cab}
                fare={quote}
                onEditStep={(key) => setStep(key)}
              />
              <button type="button" className="btn btn-primary btn-block" onClick={() => setStep('payment')}>
                Continue to payment <ArrowRight size={15} />
              </button>
            </>
          ) : null}

          {step === 'payment' ? (
            <>
              <button type="button" className="btn btn-quiet btn-sm" onClick={goBack} style={{ alignSelf: 'flex-start' }}>
                <ArrowLeft size={14} /> Back to review
              </button>
              <div className="card card-pad">
                <PaymentStep
                  amount={quote.totalAmount + (bookingData.ott?.price || 0)}
                  onPay={pay}
                  paying={paying}
                  error={paymentError}
                />
              </div>
            </>
          ) : null}
        </div>

        {schedule ? (
          <BookingSummary
            train={schedule}
            classType={classType}
            fare={quote}
            ott={bookingData.ott}
            cab={bookingData.cab}
            title={`${search.passengers} passenger${search.passengers === 1 ? '' : 's'}`}
          >
            {quote ? (
              <p className="tiny muted">
                {formatINR(quote.baseFare)} fare + {formatINR(quote.taxes)} tax +{' '}
                {formatINR(quote.serviceFee)} fee
              </p>
            ) : null}
          </BookingSummary>
        ) : null}
      </div>

      <CabConsentModal
        open={cabOpen}
        onClose={() => setCabOpen(false)}
        onAllow={allowCab}
        train={schedule}
        estimate={cabEstimate}
        defaults={{
          pickup: `${schedule?.destinationName || ''} (${schedule?.destinationCode || ''})`,
          drop: bookingData.cab.drop || `Hotel near ${schedule?.destinationName || ''}`,
          notify: bookingData.cab.notify,
        }}
      />
    </main>
  )
}
