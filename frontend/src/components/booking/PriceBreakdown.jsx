import { formatINR } from '../../utils/priceHelpers'

/** Journey fare, hotel, OTT and cab in one itemised list. */
export function PriceBreakdown({
  fare,
  hotel,
  ott,
  cab,
  transportType = 'train',
  showTotal = true,
  compact = false,
}) {
  const trainTotal = fare?.totalAmount || 0
  const fareLabel = transportType === 'bus' ? 'Bus fare' : 'Train fare'

  return (
    <div className="stack-sm">
      {fare ? (
        <>
          <div className="price-row">
            <span>
              {fareLabel} · {fare.breakdown?.length || 0} passenger
              {(fare.breakdown?.length || 0) === 1 ? '' : 's'}
            </span>
            <span className="num">{formatINR(fare.baseFare)}</span>
          </div>
          <div className="price-row">
            <span>Taxes (5%)</span>
            <span className="num">{formatINR(fare.taxes)}</span>
          </div>
          {!compact ? (
            <div className="price-row">
              <span>Service fee</span>
              <span className="num">{formatINR(fare.serviceFee)}</span>
            </div>
          ) : null}
        </>
      ) : null}

      {hotel ? (
        <div className="price-row">
          <span>
            {hotel.hotel?.name || 'Hotel'} · {hotel.nights} night{hotel.nights === 1 ? '' : 's'}
          </span>
          <span className="num">{formatINR(hotel.totalAmount)}</span>
        </div>
      ) : null}

      {ott ? (
        <div className="price-row">
          <span>OTT · {ott.name || ott.bundleType}</span>
          <span className="num">{formatINR(ott.price)}</span>
        </div>
      ) : null}

      {cab?.estimatedFare ? (
        <div className="price-row">
          <span>Cab (est., paid to driver)</span>
          <span className="num">{formatINR(cab.estimatedFare)}</span>
        </div>
      ) : null}

      {showTotal ? (
        <>
          <hr className="divider-dashed" style={{ margin: '6px 0' }} />
          <div className="price-row total">
            <span>Total payable</span>
            <span className="amount num">
              {formatINR(trainTotal + (hotel?.totalAmount || 0) + (ott?.price || 0))}
            </span>
          </div>
          {cab?.estimatedFare ? (
            <p className="tiny muted">The cab fare is settled with the driver after your ride.</p>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
