import { useEffect, useState, type ReactNode } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth'
import CustomersPage from './pages/CustomersPage'
import LoginPage from './pages/LoginPage'
import PosPage from './pages/PosPage'
import ProductsPage from './pages/ProductsPage'
import UsersPage from './pages/UsersPage'
import type { Role } from './types'

function ProtectedLayout({ children }: { children: ReactNode }) {
  const { token, user, logout } = useAuth()
  const [light, setLight] = useState(() => localStorage.getItem('pos_theme') === 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark')
    localStorage.setItem('pos_theme', light ? 'light' : 'dark')
  }, [light])

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="pos-shell">
      <aside className="pos-sidebar">
        <div className="pos-logo">
          <span>MINI-MART</span> POS
        </div>
        <nav className="pos-nav">
          <NavLink to="/" end>
            POS Checkout
          </NavLink>
          <NavLink to="/customers">Customers &amp; Credit</NavLink>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <NavLink to="/products">Inventory</NavLink>
          )}
          {user.role === 'ADMIN' && <NavLink to="/users">Staff &amp; Users</NavLink>}
        </nav>
      </aside>

      <div className="pos-body">
        <header className="pos-topbar">
          <div className="pos-shortcuts">
            <NavLink to="/" end className="shortcut-pill">
              + New Sale
            </NavLink>
            <NavLink to="/customers" className="shortcut-pill">
              + Credit / Repay
            </NavLink>
            {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
              <NavLink to="/products" className="shortcut-pill">
                + Stock
              </NavLink>
            )}
          </div>
          <div className="actions" style={{ alignItems: 'center' }}>
            <button
              type="button"
              className="secondary"
              onClick={() => setLight((prev) => !prev)}
            >
              {light ? 'Dark Mode' : 'Light Mode'}
            </button>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>
              <strong style={{ color: 'var(--text)' }}>{user.name}</strong> · {user.role}
            </span>
            <button type="button" className="secondary" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        <main className="pos-main">{children}</main>
      </div>
    </div>
  )
}

function RoleRoute({ allowed, children }: { allowed: Role[]; children: ReactNode }) {
  const { user } = useAuth()
  if (!user || !allowed.includes(user.role)) {
    return (
      <div className="card">
        <h2>403 — Forbidden</h2>
        <p>You do not have permission to view this page.</p>
      </div>
    )
  }
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <PosPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedLayout>
                <CustomersPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedLayout>
                <RoleRoute allowed={['ADMIN', 'MANAGER']}>
                  <ProductsPage />
                </RoleRoute>
              </ProtectedLayout>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedLayout>
                <RoleRoute allowed={['ADMIN']}>
                  <UsersPage />
                </RoleRoute>
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
