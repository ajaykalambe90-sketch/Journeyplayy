import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, LogOut, Ticket, Compass, CalendarDays, Film, Moon, Sun } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { initials } from '../utils/placeHelpers'
import { spring } from './ui/motion'

const LINKS = [
  { to: '/book/train', label: 'Book a journey', icon: <Ticket size={15} /> },
  { to: '/trips', label: 'My trips', icon: <CalendarDays size={15} /> },
  { to: '/discover', label: 'Discover', icon: <Compass size={15} /> },
  { to: '/ott-bundles', label: 'Entertainment', icon: <Film size={15} /> },
]

export function Navigation() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const signOut = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className="nav">
      <div className="shell nav-inner">
        <Link to="/" className="brand" aria-label="JourneyPlay home">
          <span className="brand-mark" aria-hidden="true">
            <Ticket size={17} />
          </span>
          JourneyPlay
        </Link>

        <nav className="nav-links" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-pill"
                      className="nav-pill"
                      transition={spring}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="nav-label">{link.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="grow" />

        {user ? (
          <div className="nav-auth row" style={{ gap: 8 }}>
            <Link to="/dashboard" className="row" style={{ gap: 8 }} aria-label="Your dashboard">
              <span className="avatar" aria-hidden="true">
                {initials(user.name)}
              </span>
            </Link>
            <button type="button" className="btn btn-quiet btn-icon" onClick={signOut} aria-label="Sign out">
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <div className="nav-auth row" style={{ gap: 8 }}>
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Create account
            </Link>
          </div>
        )}

        <button
          type="button"
          className="btn btn-quiet btn-icon theme-toggle"
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? 'sun' : 'moon'}
              className="theme-icon"
              initial={{ opacity: 0, rotate: -35, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 35, scale: 0.8 }}
              transition={{ duration: 0.16 }}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </motion.span>
          </AnimatePresence>
        </button>

        <button
          type="button"
          className="btn btn-quiet btn-icon nav-toggle"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="nav-drawer"
            role="dialog"
            aria-label="Menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
          >
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                style={{ display: 'flex', gap: 10, alignItems: 'center' }}
              >
                {link.icon} {link.label}
              </NavLink>
            ))}
            <button type="button" className="nav-link theme-toggle-drawer" onClick={toggleTheme}>
              {isDark ? <Sun size={15} /> : <Moon size={15} />} {isDark ? 'Light mode' : 'Dark mode'}
            </button>
            {user ? (
              <>
                <Link to="/dashboard" className="nav-link">
                  Dashboard
                </Link>
                <button type="button" className="btn btn-ghost mt-2" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <div className="stack-sm mt-2">
                <Link to="/login" className="btn btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Create account
                </Link>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
