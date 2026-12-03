import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Hotel,
  TrainFront,
  Bus,
  Film,
  CarFront,
  Compass,
  ExternalLink,
  User,
  Phone,
  CalendarDays,
  AlertTriangle,
} from 'lucide-react'
import { AnimatePresence } from 'framer-motion'
import { TripTabs } from '../components/trip/TripTabs'
import { TabPanel } from '../components/ui/motion'
import { TripStatusBadge, tripStatus } from '../components/trip/TripStatusBadge'
import { OTTPassWidget } from '../components/trip/OTTPassWidget'
import { CabTrackingWidget } from '../components/trip/CabTrackingWidget'
import { DiscoveryBoard } from '../components/discovery/DiscoveryBoard'
import { Modal } from '../components/ui/Modal'
import { EmptyState } from '../components/ui/SkeletonLoader'
import { useTrip } from '../hooks/useTrip'
import { useCabTracking } from '../hooks/useCabTracking'
import { useTrips } from '../hooks/useTrips'
import { useToast } from '../hooks/useToast'
import * as api from '../services/api'
import { classLabel, contentPackLabel, CATEGORIES } from '../utils/constants'
import { durationLabel, formatDate, formatDateTime, formatTime } from '../utils/dateHelpers'
import { formatINR } from '../utils/priceHelpers'
import { isOpenNow, priceGlyph, walkLabel } from '../utils/placeHelpers'

export function TripDetailPage() {
  const { bookingId } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'overview'
  const { trip, loading, error, reload } = useTrip(bookingId)
  const { cab, loading: cabLoading, confirm, confirming } = useCabTracking(bookingId)
  const { refreshTrips } = useTrips()
  const toast = useToast()
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [ideas, setIdeas] = useState([])

  const destination = trip?.schedule?.destinationName

  useEffect(() => {
    if (!destination) return
    let alive = true
    api
      .getRecommendations({ destination, limit: 3 })
      .then((res) => alive && setIdeas(res.all.slice(0, 3)))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [destination])

  const setTab = (next) => {
    const copy = new URLSearchParams(params)
    copy.set('tab', next)
    setParams(copy, { replace: true })
  }

  const cancel = async () => {
    setCancelling(true)
    try {
      await api.cancelBooking(bookingId)
      toast.toast('Booking cancelled — seats released')
      setCancelOpen(false)
      await reload()
      refreshTrips().catch(() => {})
    } catch (err) {
      toast.error(err.message || 'Could not cancel')
    } finally {
      setCancelling(false)
    }
  }

  const confirmCab = async (next) => {
    try {
      await confirm(next)
      toast.toast(next ? 'Cab confirmed for your arrival' : 'Cab consent withdrawn')
    } catch (err) {
      toast.error(err.message || 'Could not update the cab')
    }
  }

  if (loading) {
    return (
      <main className="page shell">
        <div className="skeleton" style={{ height: 26, width: 220, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 180, borderRadius: 18, marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 300, borderRadius: 18 }} />
      </main>
    )
  }

  if (error || !trip) {
    return (
      <main className="page shell">
        <EmptyState
          title="That trip isn't here"
          body={error?.message || 'It may belong to another account, or the link is wrong.'}
          action={
            <Link className="btn btn-primary" to="/trips">
              Back to my trips
            </Link>
          }
        />
      </main>
    )
  }

  const schedule = trip.schedule
  const status = tripStatus(trip)
  const hotel = trip.hotelBooking
  const cabData = cab ?? trip.cabBooking
  const mapsUrl = hotel
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${hotel.hotel.name}, ${hotel.hotel.address}`,
      )}`
    : null

  return (
    <main className="page shell">
      <div className="row-between wrap" style={{ marginBottom: 16 }}>
        <Link className="btn btn-quiet btn-sm" to="/trips">
          <ArrowLeft size={14} /> All trips
        </Link>
        <div className="row wrap">
          <TripStatusBadge status={status} />
          {trip.pnr ? <span className="badge badge-dark">PNR {trip.pnr}</span> : null}
        </div>
      </div>

      <div className="stack-sm" style={{ marginBottom: 18 }}>
        <p className="eyebrow">
          {formatDate(schedule.departureTime, { weekday: true, withYear: true })} ·{' '}
          {durationLabel(schedule.durationMinutes)}
        </p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.4rem)' }}>
          {schedule.originName} → {schedule.destinationName}
        </h1>
        <p className="small soft">
          {schedule.vehicleName} · {classLabel(trip.classType)} · {trip.passengers.length} passenger
          {trip.passengers.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="tabs-bar">
        <TripTabs active={tab} onChange={setTab} transportType={schedule?.transportType} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <TabPanel
          key={tab}
          panelKey={tab}
          id={`panel-${tab}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
        >
        {tab === 'overview' ? (
          <div className="sidebar-layout">
            <div className="stack">
              <section className="ticket">
                <div className="ticket-ribbon" aria-hidden="true" />
                <div className="card-pad stack" style={{ paddingLeft: 24 }}>
                  <div className="row-between wrap">
                    <span className="badge badge-saffron">
                      {schedule.transportType === 'bus' ? <Bus size={12} /> : <TrainFront size={12} />}{' '}
                      {schedule.vehicleNumber}
                    </span>
                    <span className="tiny muted row" style={{ gap: 5 }}>
                      <CalendarDays size={12} /> Arrives{' '}
                      {formatDateTime(schedule.arrivalTime)}
                    </span>
                  </div>

                  <div className="journey">
                    <div className="station">
                      <div className="station-time num">{formatTime(schedule.departureTime)}</div>
                      <div className="station-code">{schedule.originCode}</div>
                      <div className="tiny muted">{schedule.originName}</div>
                    </div>
                    <div>
                      <div className="rail" />
                      <div className="tiny muted text-center">
                        {durationLabel(schedule.durationMinutes)}
                      </div>
                    </div>
                    <div className="station right">
                      <div className="station-time num">{formatTime(schedule.arrivalTime)}</div>
                      <div className="station-code">{schedule.destinationCode}</div>
                      <div className="tiny muted">{schedule.destinationName}</div>
                    </div>
                  </div>

                  <hr className="divider-dashed" />

                  <div className="row-between wrap small">
                    <span>{classLabel(trip.classType)}</span>
                    <span className="num">{formatINR(trip.totalAmount)} paid</span>
                  </div>
                </div>
              </section>

              <div className="grid-2">
                <section className="card card-pad stack-sm">
                  <div className="row-between">
                    <h4 className="row" style={{ gap: 8 }}>
                      <Hotel size={15} /> Hotel
                    </h4>
                    {hotel ? (
                      <span className="badge badge-teal">Confirmed</span>
                    ) : (
                      <span className="badge">Not booked</span>
                    )}
                  </div>
                  {hotel ? (
                    <>
                      <strong className="small">{hotel.hotel.name}</strong>
                      <p className="tiny muted">
                        {hotel.roomType.name} · {hotel.nights} night
                        {hotel.nights === 1 ? '' : 's'} · check-in {formatDate(hotel.checkInDate, { weekday: true })}
                      </p>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => setTab('hotel')}>
                        See details
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="small muted">
                        No room yet. Hotels near {schedule.destinationName} hold a desk for your{' '}
                        {formatTime(schedule.arrivalTime)} arrival.
                      </p>
                      <Link className="btn btn-ghost btn-sm" to={`/book/hotel/${trip.id}`}>
                        Find a hotel
                      </Link>
                    </>
                  )}
                </section>

                <section className="card card-pad stack-sm">
                  <div className="row-between">
                    <h4 className="row" style={{ gap: 8 }}>
                      <CarFront size={15} /> Cab
                    </h4>
                    <span className={`badge ${trip.cabConsent ? 'badge-teal' : ''}`}>
                      {trip.cabConsent ? 'Consented' : 'Not requested'}
                    </span>
                  </div>
                  {trip.cabConsent ? (
                    <>
                      <p className="small soft">
                        Pickup at {trip.cabPickupLocation}, drop at {trip.cabDropLocation}.
                      </p>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => setTab('transport')}>
                        Track the ride
                      </button>
                    </>
                  ) : (
                    <p className="small muted">
                      No cab was requested. You can still grab one at the station, or add consent on
                      your next booking.
                    </p>
                  )}
                </section>
              </div>

              <section className="card card-pad">
                <OTTPassWidget bundle={trip.ottBundle} schedule={schedule} onStart={() => setTab('entertainment')} />
              </section>

              <section className="card card-pad stack-sm">
                <div className="row-between">
                  <h4 className="row" style={{ gap: 8 }}>
                    <Compass size={15} /> Three ideas near the station
                  </h4>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setTab('discover')}>
                    All of {schedule.destinationName}
                  </button>
                </div>
                <div className="stack-sm">
                  {ideas.map((idea) => (
                    <div key={idea.id} className="row-between">
                      <div>
                        <strong className="small">{idea.name}</strong>
                        <p className="tiny muted">
                          {walkLabel(idea.distanceFromStation)} · {priceGlyph(idea.priceLevel)} ·{' '}
                          {isOpenNow(idea.openingHours) ? 'open now' : 'closed now'}
                        </p>
                      </div>
                      <span className="badge badge-gold">★ {idea.rating.toFixed(1)}</span>
                    </div>
                  ))}
                  {!ideas.length ? <p className="small muted">Loading the guide…</p> : null}
                </div>
              </section>

              {status === 'upcoming' || status === 'travelling' ? (
                <div className="row">
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setCancelOpen(true)}>
                    Cancel booking
                  </button>
                </div>
              ) : null}
            </div>

            <aside>
              <div className="card card-pad stack-sm">
                <p className="eyebrow">Trip at a glance</p>
                <div className="row-between small">
                  <span className="muted">{schedule?.transportType === 'bus' ? 'Bus' : 'Train'}</span>
                  <span>{formatINR(trip.totalAmount)}</span>
                </div>
                {hotel ? (
                  <div className="row-between small">
                    <span className="muted">Hotel</span>
                    <span>{formatINR(hotel.totalAmount)}</span>
                  </div>
                ) : null}
                {trip.ottBundle ? (
                  <div className="row-between small">
                    <span className="muted">Entertainment</span>
                    <span>{formatINR(trip.ottBundle.price)}</span>
                  </div>
                ) : null}
                {cabData?.estimatedFare ? (
                  <div className="row-between small">
                    <span className="muted">Cab (est.)</span>
                    <span>{formatINR(cabData.estimatedFare)}</span>
                  </div>
                ) : null}
                <hr className="divider-dashed" />
                <div className="row-between">
                  <strong>Booked</strong>
                  <strong className="num">
                    {formatINR(
                      trip.totalAmount +
                        (hotel?.totalAmount || 0) +
                        (trip.ottBundle?.price || 0),
                    )}
                  </strong>
                </div>
                <p className="tiny muted">
                  The cab fare is settled with the driver; everything else is already paid.
                </p>
              </div>
            </aside>
          </div>
        ) : null}

        {tab === 'train' ? (
          <div className="stack">
            <section className="card card-pad stack-sm">
              <div className="row-between wrap">
                <h3>Your ticket</h3>
                <span className="badge badge-dark">PNR {trip.pnr || 'pending'}</span>
              </div>
              <div className="input-row">
                <div>
                  <span className="label">Boards</span>
                  <p className="small">
                    {schedule.originName} ({schedule.originCode})
                    <br />
                    {formatDateTime(schedule.departureTime)}
                  </p>
                </div>
                <div>
                  <span className="label">Arrives</span>
                  <p className="small">
                    {schedule.destinationName} ({schedule.destinationCode})
                    <br />
                    {formatDateTime(schedule.arrivalTime)}
                  </p>
                </div>
                <div>
                  <span className="label">Coach / class</span>
                  <p className="small">{classLabel(trip.classType)}</p>
                </div>
              </div>
              {schedule.amenities?.length ? (
                <div className="row wrap" style={{ gap: 6 }}>
                  {schedule.amenities.map((amenity) => (
                    <span key={amenity} className="badge">
                      {amenity}
                    </span>
                  ))}
                </div>
              ) : null}
            </section>

            <section className="card card-pad stack-sm">
              <h4>Passengers</h4>
              {trip.passengers.map((passenger, index) => {
                const row = trip.fare?.breakdown?.[index]
                return (
                  <div key={index} className="row-between small">
                    <span>
                      <User size={12} className="muted" /> {passenger.name}
                      <span className="muted">
                        {' '}
                        · {passenger.age} yrs · {passenger.gender}
                      </span>
                    </span>
                    <span className="num">{formatINR(row?.fare || 0)}</span>
                  </div>
                )
              })}
              <hr className="divider" />
              <div className="price-row">
                <span>Taxes & fee</span>
                <span className="num">
                  {formatINR((trip.fare?.taxes || 0) + (trip.fare?.serviceFee || 0))}
                </span>
              </div>
              <div className="price-row total">
                <span>Total paid</span>
                <span className="amount num">{formatINR(trip.totalAmount)}</span>
              </div>
            </section>

            <section className="card card-pad stack-sm">
              <h4>Contact for this booking</h4>
              <p className="small row" style={{ gap: 8 }}>
                <Phone size={14} className="muted" /> {trip.contactPhone}
              </p>
              <p className="small row" style={{ gap: 8 }}>
                <MapPin size={14} className="muted" /> {trip.contactEmail}
              </p>
            </section>
          </div>
        ) : null}

        {tab === 'hotel' ? (
          hotel ? (
            <div className="sidebar-layout">
              <div className="stack">
                <section className="card card-pad stack-sm">
                  <div className="row-between wrap">
                    <div>
                      <p className="eyebrow">Your room</p>
                      <h3 style={{ marginTop: 2 }}>{hotel.hotel.name}</h3>
                    </div>
                    <span className="badge badge-teal">Confirmed</span>
                  </div>
                  <p className="small soft">{hotel.hotel.address}</p>
                  <div className="row wrap" style={{ gap: 6 }}>
                    {hotel.hotel.acceptsLateArrival ? (
                      <span className="badge badge-teal">24h check-in</span>
                    ) : null}
                    <span className="badge">★ {hotel.hotel.rating.toFixed(1)}</span>
                    <span className="badge">{walkLabel(hotel.hotel.distanceKm)} to station</span>
                  </div>

                  <div className="input-row mt-2">
                    <div>
                      <span className="label">Check-in</span>
                      <p className="small">{formatDate(hotel.checkInDate, { weekday: true, withYear: true })}</p>
                      <p className="tiny muted">from {hotel.hotel.checkInTime}</p>
                    </div>
                    <div>
                      <span className="label">Check-out</span>
                      <p className="small">{formatDate(hotel.checkOutDate, { weekday: true, withYear: true })}</p>
                      <p className="tiny muted">by {hotel.hotel.checkOutTime}</p>
                    </div>
                    <div>
                      <span className="label">Room</span>
                      <p className="small">{hotel.roomType.name}</p>
                      <p className="tiny muted">
                        {hotel.guests} guest{hotel.guests === 1 ? '' : 's'} · {hotel.rooms} room
                        {hotel.rooms === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>

                  <div className="row wrap mt-2">
                    <span className="badge">Reference {hotel.hotelBookingId}</span>
                    {mapsUrl ? (
                      <a className="btn btn-ghost btn-sm" href={mapsUrl} target="_blank" rel="noreferrer">
                        <ExternalLink size={13} /> Directions
                      </a>
                    ) : null}
                    <Link className="btn btn-ghost btn-sm" to={`/book/hotel/${trip.id}`}>
                      Change hotel
                    </Link>
                  </div>
                </section>

                <section className="card card-pad stack-sm">
                  <h4>Contact the hotel</h4>
                  <p className="small row" style={{ gap: 8 }}>
                    <Phone size={14} className="muted" /> Desk: +91 22 4000 1200
                  </p>
                  <p className="small row" style={{ gap: 8 }}>
                    <User size={14} className="muted" /> Booked under {hotel.hotel.name}
                  </p>
                  <p className="tiny muted">
                    Free cancellation until 24 hours before check-in. Nothing is charged now — pay
                    at the property.
                  </p>
                </section>
              </div>

              <aside>
                <div className="card card-pad stack-sm">
                  <p className="eyebrow">Stay</p>
                  <h3 style={{ fontSize: '1.15rem' }}>{hotel.nights} nights</h3>
                  <div className="row-between small">
                    <span className="muted">Room subtotal</span>
                    <span>{formatINR(hotel.totalAmount)}</span>
                  </div>
                  <div className="row-between small">
                    <span className="muted">Due at check-in</span>
                    <span>{formatINR(hotel.totalAmount)}</span>
                  </div>
                  <p className="tiny muted">Nothing charged in advance.</p>
                </div>
              </aside>
            </div>
          ) : (
            <EmptyState
              title="No hotel on this trip"
              body={`Rooms near ${schedule.destinationName} are sorted by distance and filtered for your ${formatTime(
                schedule.arrivalTime,
              )} arrival.`}
              icon={<Hotel size={22} />}
              action={
                <Link className="btn btn-primary" to={`/book/hotel/${trip.id}`}>
                  Find a hotel
                </Link>
              }
            />
          )
        ) : null}

        {tab === 'entertainment' ? (
          <div className="sidebar-layout">
            <div className="stack">
              <section className="card card-pad stack">
                <div>
                  <p className="eyebrow">Onboard viewing</p>
                  <h3 style={{ marginTop: 4 }}>
                    {trip.ottBundle ? 'Your pass for this journey' : 'No pass on this trip'}
                  </h3>
                </div>
                <OTTPassWidget bundle={trip.ottBundle} schedule={schedule} onStart={() => toast.toast('The streaming player is out of scope in this build')} />
                {trip.ottBundle ? (
                  <p className="small soft">
                    {contentPackLabel(trip.ottBundle.contentPack)} · the pass runs from departure to
                    two hours after arrival ({Math.round(trip.ottBundle.durationMinutes / 60)}h).
                  </p>
                ) : (
                  <>
                    <p className="small soft">
                      This booking was made without entertainment. Passes for this journey start at
                      ₹49 and last exactly as long as the ride.
                    </p>
                    <Link className="btn btn-primary btn-sm" to="/ott-bundles">
                      Browse passes
                    </Link>
                  </>
                )}
              </section>

              <section className="card card-pad stack-sm">
                <h4>Published categories</h4>
                <div className="row wrap" style={{ gap: 6 }}>
                  {CATEGORIES.map((category) => (
                    <span key={category.value} className="badge">
                      {category.label}
                    </span>
                  ))}
                </div>
                <p className="tiny muted">
                  Streaming itself lives in the separate player; this build covers the passes,
                  booking and trip experience.
                </p>
              </section>
            </div>

            <aside>
              <div className="card card-pad stack-sm">
                <p className="eyebrow">Why micro-passes</p>
                <p className="small soft">
                  A monthly subscription charges for 30 days; most journeys are under 10
                  hours. Passes are priced to the trip, and expiry is automatic.
                </p>
                <Link className="btn btn-ghost btn-sm" to="/ott-passes">
                  All my passes
                </Link>
              </div>
            </aside>
          </div>
        ) : null}

        {tab === 'transport' ? (
          <div className="sidebar-layout">
            <div className="stack">
              <CabTrackingWidget
                cab={cabData}
                onConfirm={confirmCab}
                confirming={confirming}
                loading={cabLoading && !cabData}
              />
              {!trip.cabConsent ? (
                <div className="pill-note">
                  <AlertTriangle size={17} style={{ flex: 'none', marginTop: 1 }} />
                  <span>
                    This trip has no cab consent, so nothing can be dispatched. Consent is collected
                    while booking so you always know the pickup, drop and fare range.
                  </span>
                </div>
              ) : null}
            </div>

            <aside>
              <div className="card card-pad stack-sm">
                <p className="eyebrow">Pickup</p>
                <p className="small">
                  {cabData?.pickupLocation || trip.cabPickupLocation}
                </p>
                <p className="tiny muted">Arrival {formatDateTime(schedule.arrivalTime)}</p>
                <hr className="divider-dashed" />
                <p className="eyebrow">Drop</p>
                <p className="small">{cabData?.dropLocation || trip.cabDropLocation || 'Not set'}</p>
              </div>
            </aside>
          </div>
        ) : null}

        {tab === 'discover' ? (
          <DiscoveryBoard city={schedule.destinationName} bookingId={trip.id} compact />
        ) : null}
        </TabPanel>
      </AnimatePresence>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel this booking?"
        description="Seats go back to the pool. A refund lands on the original payment method in 5–7 working days."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setCancelOpen(false)}>
              Keep the trip
            </button>
            <button type="button" className="btn btn-danger" onClick={cancel} disabled={cancelling}>
              {cancelling ? 'Cancelling…' : 'Cancel booking'}
            </button>
          </>
        }
      >
        <p className="small soft">
          {schedule.vehicleName} · {formatDate(schedule.departureTime, { weekday: true, withYear: true })}{' '}
          · {trip.passengers.length} passenger{trip.passengers.length === 1 ? '' : 's'}
        </p>
        {trip.hotelBooking ? (
          <p className="small soft mt-2">
            The hotel booking ({trip.hotelBooking.hotelBookingId}) is not cancelled automatically —
            call the property to release it.
          </p>
        ) : null}
      </Modal>
    </main>
  )
}
