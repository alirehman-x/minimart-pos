import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, login } from '../api'
import { useAuth } from '../auth'

export default function LoginPage() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setSession } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await login(phone.trim(), password)
      setSession(res)
      navigate('/')
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Unable to reach server')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-shell">
      <div className="login-brand">
        <div>
          <span style={{ color: '#34d399', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em' }}>
            RETAIL POINT OF SALE
          </span>
          <h1>Mini-Mart POS</h1>
          <p>
            Fast checkout, real-time inventory, customer store credit, and daily profit analytics.
          </p>
        </div>
        <div style={{ color: '#64748b', fontSize: 13 }}>
          Roles: ADMIN · MANAGER · CASHIER
        </div>
      </div>

      <div className="login-panel">
        <div className="login-box">
          <h2 style={{ marginBottom: 6 }}>Staff Sign In</h2>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 0, marginBottom: 24 }}>
            Enter your registered 12-digit phone number and password.
          </p>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label>
              Phone Number
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="923001234567"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button type="submit" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
