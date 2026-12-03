import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export function NotFoundPage() {
  return (
    <main className="page shell">
      <div className="empty" style={{ padding: '70px 24px', maxWidth: 620, margin: '0 auto' }}>
        <div className="empty-icon">
          <Compass size={22} />
        </div>
        <p className="eyebrow">Wrong platform</p>
        <h1 style={{ fontSize: '2rem', marginTop: 6 }}>This route doesn't exist</h1>
        <p className="small soft mt-2">
          The page may have moved, or the link was mistyped. The booking flow is a good place to
          restart.
        </p>
        <div className="row wrap mt-3" style={{ justifyContent: 'center' }}>
          <Link className="btn btn-primary" to="/book/train">
            Book a journey
          </Link>
          <Link className="btn btn-ghost" to="/">
            Home
          </Link>
        </div>
      </div>
    </main>
  )
}
