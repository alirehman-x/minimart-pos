import type { ReactNode } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth'
import AnalyticsPage from './pages/AnalyticsPage'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import PosPage from './pages/PosPage'
import ProductsPage from './pages/ProductsPage'
import UsersPage from './pages/UsersPage'
import type { Role } from './types'

function ProtectedLayout({ children }: { children: ReactNode }) {
  const { token, user, logout } = useAuth()
  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <nav className="nav">
        <div>
          <Link to="/">Dashboard</Link>
          <Link to="/pos">POS</Link>
          <Link to="/customers">Customers</Link>
          {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
            <>
              <Link to="/products">Inventory</Link>
              <Link to="/analytics">Analytics</Link>
            </>
          )}
          {user.role === 'ADMIN' && <Link to="/users">Users</Link>}
        </div>
        <div className="actions" style={{ alignItems: 'center' }}>
          <span>
            {user.name} ({user.role})
          </span>
          <button type="button" className="secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </nav>
      <div className="container">{children}</div>
    </>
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
                <DashboardPage />
              </ProtectedLayout>
            }
          />
          <Route
            path="/pos"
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
            path="/analytics"
            element={
              <ProtectedLayout>
                <RoleRoute allowed={['ADMIN', 'MANAGER']}>
                  <AnalyticsPage />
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
