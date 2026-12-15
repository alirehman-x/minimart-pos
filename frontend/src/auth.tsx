import { createContext, useContext, useState, type ReactNode } from 'react'
import type { LoginResponse, Role } from './types'

interface AuthUser {
  name: string
  role: Role
}

interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  setSession: (res: LoginResponse) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('pos_token'))
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('pos_user')
    return raw ? (JSON.parse(raw) as AuthUser) : null
  })

  function setSession(res: LoginResponse) {
    const authUser: AuthUser = { name: res.name, role: res.role }
    localStorage.setItem('pos_token', res.token)
    localStorage.setItem('pos_user', JSON.stringify(authUser))
    setToken(res.token)
    setUser(authUser)
  }

  function logout() {
    localStorage.removeItem('pos_token')
    localStorage.removeItem('pos_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
