import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Hotel as HotelIcon, BedDouble, Loader2, TrainFront, Bus } from 'lucide-react'
import { HotelSearchForm } from '../components/hotel/HotelSearchForm'
import { HotelResultsList } from '../components/hotel/HotelResultsList'
import { RoomSelection } from '../components/hotel/RoomSelection'
import { GuestForm } from '../components/hotel/GuestForm'
import { PriceBreakdown } from '../components/booking/PriceBreakdown'
import { useTrip } from '../hooks/useTrip'
import { useToast } from '../hooks/useToast'
import { useAuth } from '../hooks/useAuth'
import * as api from '../services/api'
import { addDays, formatTime, isLateArrival, nightsBetween } from '../utils/dateHelpers'
import { calculateFare, formatINR } from '../utils/priceHelpers'
import { classLabel } from '../utils/constants'
import { validateGuest } from '../utils/validation'

export function HotelBookingPage() {
  const { trainBookingId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { trip, loading: tripLoading, error: tripError } = useTrip(trainBookingId)

  const [form, setForm] = useState({
    stationCode: '',
    checkIn: addDays(new Date().toISOString().slice(0, 10), 0),
    checkOut: addDays(new Date().toISOString().slice(0, 10), 1),
    guests: 1,
    rooms: 1,
    maxPrice: '',
  })
  const [hotels, setHotels] = useState([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [roomTypeId, setRoomTypeId] = useState('std')
  const [guest, setGuest] = useState({ name: '', phone: '', email: '', notes: '' })
  const [guestErrors, setGuestErrors] = useState({})
  const [booking, setBooking] = useState(false)
  const seededFor = useRef(null)

  const arrivalTime = trip?.schedule ? formatTime(trip.schedule.arrivalTime) : '12:00'
  const lateArrival = isLateArrival(arrivalTime)
  const nights = nightsBetween(form.checkIn, form.checkOut)

  const fare = useMemo(() => {
    if (!trip?.schedule) return null
    return calculateFare(trip.schedule, 1, trip.passengers)
  }, [trip])

  const search = async (override) => {
    const next = override || form
    if (!next.stationCode) {
      setSearchError('Pick a city to search')
      return
    }
    setSearching(true)
    setSearchError('')
    try {
      const results = await api.suggestHotels({
        stationCode: next.stationCode,
        arrivalTime,
        checkInDate: next.checkIn,
        checkOutDate: next.checkOut,
        guests: next.guests,
        rooms: next.rooms,
        maxPrice: next.maxPrice || undefined,
      })
      setHotels(results)
    } catch (err) {
      setSearchError(err.message || 'Could not load hotels')
      setHotels([])
    } finally {
      setSearching(false)
    }
  }

  // Pre-fill from the train: destination city, arrival date, passenger count.
  useEffect(() => {
    if (!trip || seededFor.current === trip.id) return
    seededFor.current = trip.id
    const arrivalDate = trip.schedule.arrivalTime.slice(0, 10)
    const next = {
      stationCode: trip.schedule.destinationCode,
      checkIn: arrivalDate,
      checkOut: addDays(arrivalDate, 1),
      guests: Math.min(4, Math.max(1, trip.passengers.length)),
      rooms: 1,
      maxPrice: '',
    }
    setForm(next)
    setGuest({
      name: trip.passengers[0]?.name || user?.name || '',
      phone: trip.contactPhone || user?.phone || '',
      email: trip.contactEmail || user?.email || '',
      notes: '',
    })
    search(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trip])

  const preview = useMemo(() => {
    if (!selectedHotel) return null
    const room = selectedHotel.roomTypes.find((r) => r.id === roomTypeId) || selectedHotel.roomTypes[0]
    return {
      hotel: selectedHotel,
      roomType: room,
      nights,
      guests: form.guests,
      rooms: form.rooms,
      totalAmount: Math.round(selectedHotel.pricePerNight * room.priceMultiplier * nights * form.rooms),
    }
  }, [selectedHotel, roomTypeId, nights, form.guests, form.rooms])

  const book = async () => {
    const errors = validateGuest(guest)
    setGuestErrors(errors)
    if (Object.keys(errors).length) return
    if (!trainBookingId) {
      toast.error('Hotels are booked against a journey — start with a train or bus')
      return
    }
    setBooking(true)
    try {
      await api.bookHotel({
        bookingId: trainBookingId,
        hotelId: selectedHotel.id,
        roomTypeId,
        checkInDate: form.checkIn,
        checkOutDate: form.checkOut,
        guests: form.guests,
        rooms: form.rooms,
        contactPhone: guest.phone,
        contactEmail: guest.email,
      })
      toast.toast('Hotel confirmed — details added to your trip')
      navigate(`/trip/${trainBookingId}?tab=hotel`)
    } catch (err) {
      toast.error(err.message || 'Could not book the hotel')
    } finally {
      setBooking(false)
    }
  }

  if (tripLoading) {
    return (
      <main className="page shell">
        <div className="skeleton" style={{ height: 30, width: 260, marginBottom: 18 }} />
        <div className="skeleton" style={{ height: 220, borderRadius: 18 }} />
      </main>
    )
  }

  if (tripError) {
    return (
      <main className="page shell">
        <div className="empty">
          <h3>We couldn't load that booking</h3>
          <p className="small soft mt-1">{tripError.message}</p>
          <Link className="btn btn-primary mt-3" to="/trips">
            Back to my trips
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page shell">
      <div className="stack-sm" style={{ marginBottom: 18 }}>
        <p className="eyebrow">Step 2 · somewhere to sleep</p>
        <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.3rem)' }}>
          {trip ? `A bed near ${trip.schedule.destinationName}` : 'Find a hotel'}
        </h1>
        {trip ? (
          <p className="small soft">
            Your {trip.schedule.transportType === 'bus' ? 'bus' : 'train'} arrives at{' '}
            <strong>{arrivalTime}</strong> on {trip.schedule.arrivalTime.slice(0, 10)}.{' '}
            {lateArrival
              ? 'Late arrival — only hotels with a 24-hour desk are shown.'
              : 'Check-in is pre-filled for your arrival date.'}
          </p>
        ) : (
          <p className="small soft">
            Search freely, then link the room to a journey booking so it appears in the same trip.
          </p>
        )}
      </div>

      {trip ? (
        <div className="card card-pad row-between wrap" style={{ marginBottom: 20 }}>
          <div className="row" style={{ gap: 12 }}>
            <span className="badge badge-saffron">
              {trip.schedule.transportType === 'bus' ? <Bus size={12} /> : <TrainFront size={12} />}{' '}
              {trip.schedule.vehicleNumber}
            </span>
            <div>
              <strong className="small">
                {trip.schedule.originName} → {trip.schedule.destinationName}
              </strong>
              <p className="tiny muted">
                {classLabel(trip.classType)} · PNR {trip.pnr || 'pending'} ·{' '}
                {trip.passengers.length} passenger{trip.passengers.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <Link className="btn btn-quiet btn-sm" to={`/trip/${trip.id}`}>
            Skip hotel, view trip <ArrowRight size={13} />
          </Link>
        </div>
      ) : null}

      <div className="sidebar-layout">
        <div className="stack">
          <section className="card card-pad stack">
            <div className="row-between">
              <h3>Where and when</h3>
              {trip ? (
                <span className="badge badge-teal">
                  Pre-filled from your {trip.schedule.transportType === 'bus' ? 'bus' : 'train'}
                </span>
              ) : null}
            </div>
            <HotelSearchForm
              value={form}
              onChange={setForm}
              onSubmit={() => search()}
              lockedStation={Boolean(trip)}
              lockNote={trip ? 'Set from your destination station' : undefined}
              errors={{ stationCode: searchError && !form.stationCode ? searchError : undefined }}
            />
          </section>

          {selectedHotel ? (
            <>
              <div className="row-between wrap">
                <div className="row" style={{ gap: 10 }}>
                  {selectedHotel.image ? (
                    <img
                      src={selectedHotel.image}
                      alt=""
                      style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }}
                    />
                  ) : null}
                  <div>
                    <strong>{selectedHotel.name}</strong>
                    <p className="tiny muted">
                      {selectedHotel.distanceKm.toFixed(1)} km from the station · ★{' '}
                      {selectedHotel.rating.toFixed(1)}
                    </p>
                  </div>
                </div>
                <button type="button" className="btn btn-quiet btn-sm" onClick={() => setSelectedHotel(null)}>
                  Change hotel
                </button>
              </div>

              <section className="card card-pad stack">
                <RoomSelection
                  hotel={selectedHotel}
                  value={roomTypeId}
                  onChange={setRoomTypeId}
                  nights={nights}
                  rooms={form.rooms}
                />
              </section>

              <section className="card card-pad stack">
                <h4>Who's checking in?</h4>
                <GuestForm value={guest} onChange={setGuest} errors={guestErrors} />
              </section>

              <section className="card card-pad stack-sm">
                <div className="row-between">
                  <span className="small muted">Payable at the hotel</span>
                  <strong style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem' }}>
                    {formatINR(preview.totalAmount)}
                  </strong>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-lg btn-block"
                  onClick={book}
                  disabled={booking || !trainBookingId}
                >
                  {booking ? <Loader2 size={17} /> : <HotelIcon size={16} />}
                  {booking ? 'Confirming…' : trainBookingId ? 'Confirm hotel' : 'Add a journey booking first'}
                </button>
                {!trainBookingId ? (
                  <p className="tiny muted text-center">
                    A room has to belong to a journey —{' '}
                    <Link className="link" to={`/book/train?destination=${form.stationCode}`}>
                      book the journey first
                    </Link>
                    .
                  </p>
                ) : (
                  <p className="tiny muted text-center">
                    No card needed now. The hotel collects at check-in; free cancellation until 24h
                    before arrival.
                  </p>
                )}
              </section>
            </>
          ) : (
            <HotelResultsList
              hotels={hotels}
              loading={searching}
              selectedId={null}
              onSelect={(hotel) => {
                setSelectedHotel(hotel)
                setRoomTypeId(hotel.roomTypes[0].id)
              }}
              arrivalTime={arrivalTime}
              lateArrival={lateArrival}
              autoFilled={Boolean(trip)}
            />
          )}
        </div>

        <aside>
          <div className="card card-pad stack">
            <p className="eyebrow">This stay</p>
            {preview ? (
              <>
                <h3 style={{ fontSize: '1.15rem' }}>{preview.hotel.name}</h3>
                <p className="small soft">
                  {preview.roomType.name} · {nights} night{nights === 1 ? '' : 's'} ·{' '}
                  {form.guests} guest{form.guests === 1 ? '' : 's'}
                </p>
                <div className="row wrap" style={{ gap: 6 }}>
                  {preview.hotel.acceptsLateArrival ? (
                    <span className="badge badge-teal">24h check-in</span>
                  ) : null}
                  <span className="badge">Check-in {preview.hotel.checkInTime}</span>
                </div>
                <hr className="divider-dashed" />
                <PriceBreakdown hotel={preview} fare={null} />
                <p className="tiny muted">
                  {trip?.schedule?.transportType === 'bus' ? 'Bus fare' : 'Train fare'} of{' '}
                  {formatINR(fare?.totalAmount || trip?.totalAmount || 0)} is already paid on booking{' '}
                  {trip?.pnr}.
                </p>
              </>
            ) : (
              <>
                <div className="empty" style={{ padding: '26px 14px' }}>
                  <div className="empty-icon">
                    <BedDouble size={20} />
                  </div>
                  <p className="small soft">
                    {trip
                      ? `Rooms near ${trip.schedule.destinationName} sorted by distance, filtered for your ${arrivalTime} arrival.`
                      : 'Search a city and pick a hotel to see the stay summary.'}
                  </p>
                </div>
                <Link className="btn btn-ghost btn-sm btn-block" to="/trips">
                  <ArrowLeft size={13} /> Back to trips
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  )
}
