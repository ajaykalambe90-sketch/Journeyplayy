import { useState } from 'react'
import { Lock, CreditCard, Smartphone, Building2, Loader2 } from 'lucide-react'
import { formatINR } from '../../utils/priceHelpers'

const METHODS = [
  { value: 'upi', label: 'UPI', icon: <Smartphone size={16} />, hint: 'GPay, PhonePe, Paytm' },
  { value: 'card', label: 'Card', icon: <CreditCard size={16} />, hint: 'Visa, Mastercard, RuPay' },
  { value: 'netbanking', label: 'Net banking', icon: <Building2 size={16} />, hint: 'All major banks' },
]

/*
  Stands in for Razorpay checkout: the backend exposes order/verify routes, but
  no route table exists yet, so this simulates the confirm step and issues the PNR.
*/
export function PaymentStep({ amount, onPay, paying, error }) {
  const [method, setMethod] = useState('upi')

  return (
    <div className="stack">
      <div className="card card-pad">
        <div className="row-between">
          <span className="small soft">Amount payable</span>
          <strong style={{ fontFamily: 'var(--serif)', fontSize: '1.7rem' }}>{formatINR(amount)}</strong>
        </div>
        <p className="tiny muted mt-1">
          Includes the ₹50 service fee and 5% taxes on the journey fare. Hotel, OTT and cab are
          itemised above.
        </p>
      </div>

      <div className="stack-sm" role="radiogroup" aria-label="Payment method">
        {METHODS.map((option) => (
          <label
            key={option.value}
            className={`card ${method === option.value ? 'card-selected' : 'card-hover'}`}
            style={{ padding: '13px 16px', display: 'flex', gap: 12, alignItems: 'center', cursor: 'pointer' }}
          >
            <input
              type="radio"
              name="payment-method"
              value={option.value}
              checked={method === option.value}
              onChange={() => setMethod(option.value)}
              style={{ accentColor: 'var(--saffron)' }}
            />
            <span style={{ color: 'var(--teal)' }}>{option.icon}</span>
            <span className="grow">
              <strong className="small">{option.label}</strong>
              <span className="tiny muted" style={{ display: 'block' }}>
                {option.hint}
              </span>
            </span>
          </label>
        ))}
      </div>

      {method === 'card' ? (
        <div className="card card-pad stack-sm" style={{ background: 'var(--cream)' }}>
          <p className="tiny muted">
            Demo mode: card details are not collected. Press pay to simulate a successful payment.
          </p>
        </div>
      ) : null}

      {error ? <p className="error-text" role="alert">{error}</p> : null}

      <button
        type="button"
        className="btn btn-primary btn-lg btn-block"
        onClick={() => onPay(method)}
        disabled={paying}
      >
        {paying ? <Loader2 size={17} className="spin" /> : <Lock size={16} />}
        {paying ? 'Confirming payment…' : `Pay ${formatINR(amount)}`}
      </button>
      <p className="tiny muted text-center">
        <Lock size={11} style={{ verticalAlign: '-1px' }} /> Simulated payment — no money moves in
        this build.
      </p>
    </div>
  )
}
