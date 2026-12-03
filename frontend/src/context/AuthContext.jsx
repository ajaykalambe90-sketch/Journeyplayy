import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import * as api from '../services/api'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => api.readSession()?.user ?? null)
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    let alive = true
    if (!api.readSession()) {
      setBooting(false)
      return () => {
        alive = false
      }
    }
    api
      .me()
      .then((fresh) => alive && setUser(fresh))
      .catch(() => {
        if (alive) setUser(null)
      })
      .finally(() => alive && setBooting(false))
    return () => {
      alive = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const session = await api.login(credentials)
    setUser(session.user)
    return session.user
  }, [])

  /**
   * Registration is two steps: the server creates the account unverified and
   * issues a 6-digit code (returned as devOtp while OTP_DEBUG is on).
   */
  const register = useCallback(async (details) => api.register(details), [])

  const verifyOtp = useCallback(async ({ email, otp }) => {
    const result = await api.verifyOtp({ email, otp })
    return result
  }, [])

  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, booting, isAuthenticated: Boolean(user), login, register, verifyOtp, logout }),
    [user, booting, login, register, verifyOtp, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
