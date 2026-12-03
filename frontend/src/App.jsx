import { useEffect, useRef } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Ticket } from 'lucide-react'
import { Navigation } from './components/Navigation'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Toaster } from './components/ui/Modal'
import { PageTransition } from './components/ui/motion'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { TrainBookingPage } from './pages/TrainBookingPage'
import { HotelBookingPage } from './pages/HotelBookingPage'
import { TripDetailPage } from './pages/TripDetailPage'
import { MyTripsPage } from './pages/MyTripsPage'
import { LocalDiscoveryPage } from './pages/LocalDiscoveryPage'
import { OttBundlesPage } from './pages/OttBundlesPage'
import { OttPassesPage } from './pages/OttPassesPage'
import { NotFoundPage } from './pages/NotFoundPage'

function ScrollAndFocus() {
  const { pathname } = useLocation()
  const mainRef = useRef(null)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
    const skip = document.getElementById('main-content')
    if (skip) {
      skip.setAttribute('tabindex', '-1')
      skip.focus({ preventScroll: true })
    }
    document.title = `JourneyPlay — ${pathname === '/' ? 'one journey, everything sorted' : pathname.replace(/^\//, '').replace(/[-/]/g, ' ')}`
  }, [pathname])
  return <span ref={mainRef} hidden />
}

/* Routes stay declarative; each page is wrapped so AnimatePresence has a motion
   element to cross-fade when the pathname changes. */
function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <HomePage />
            </PageTransition>
          }
        />
        <Route
          path="/login"
          element={
            <PageTransition>
              <LoginPage />
            </PageTransition>
          }
        />
        <Route
          path="/register"
          element={
            <PageTransition>
              <RegisterPage />
            </PageTransition>
          }
        />
        <Route
          path="/dashboard"
          element={
            <PageTransition>
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/book/train"
          element={
            <PageTransition>
              <ProtectedRoute>
                <TrainBookingPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/book/hotel"
          element={
            <PageTransition>
              <ProtectedRoute>
                <HotelBookingPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/book/hotel/:trainBookingId"
          element={
            <PageTransition>
              <ProtectedRoute>
                <HotelBookingPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/trips"
          element={
            <PageTransition>
              <ProtectedRoute>
                <MyTripsPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/trip/:bookingId"
          element={
            <PageTransition>
              <ProtectedRoute>
                <TripDetailPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/ott-passes"
          element={
            <PageTransition>
              <ProtectedRoute>
                <OttPassesPage />
              </ProtectedRoute>
            </PageTransition>
          }
        />
        <Route
          path="/discover"
          element={
            <PageTransition>
              <LocalDiscoveryPage />
            </PageTransition>
          }
        />
        <Route
          path="/discover/:city"
          element={
            <PageTransition>
              <LocalDiscoveryPage />
            </PageTransition>
          }
        />
        <Route
          path="/ott-bundles"
          element={
            <PageTransition>
              <OttBundlesPage />
            </PageTransition>
          }
        />
        {/* Legacy route from the previous single-page booking screen. */}
        <Route path="/integrated-booking" element={<Navigate to="/book/train" replace />} />
        <Route
          path="*"
          element={
            <PageTransition>
              <NotFoundPage />
            </PageTransition>
          }
        />
      </Routes>
    </AnimatePresence>
  )
}

export function App() {
  return (
    <>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <Navigation />
      <ScrollAndFocus />
      <div id="main-content">
        <AnimatedRoutes />
      </div>

      <footer className="footer">
        <div className="shell row-between wrap" style={{ gap: 12 }}>
          <Link to="/" className="brand" style={{ fontSize: '1rem' }}>
            <span className="brand-mark" style={{ width: 26, height: 26, borderRadius: 8 }}>
              <Ticket size={14} />
            </span>
            JourneyPlay
          </Link>
          <p className="tiny">
            Frontend for backend-unified · demo data lives in your browser · no payments are taken
          </p>
          <nav className="row wrap" style={{ gap: 14 }} aria-label="Footer">
            <Link className="tiny" to="/book/train">
              Book
            </Link>
            <Link className="tiny" to="/trips">
              Trips
            </Link>
            <Link className="tiny" to="/ott-bundles">
              Entertainment
            </Link>
            <Link className="tiny" to="/discover">
              Discover
            </Link>
          </nav>
        </div>
      </footer>

      <Toaster />
    </>
  )
}
