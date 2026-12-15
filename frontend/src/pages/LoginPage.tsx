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

  // TODO: remove test shortcut before production
  async function handleTestAdminLogin() {
    setError('')
    setLoading(true)
    try {
      const res = await login('923001234567', '123admin')
      setSession(res)
      navigate('/')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reach server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 420, margin: '60px auto' }}>
        <h2>Mini-Mart POS — Login</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Phone (12 digits, e.g. 923001234567)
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
          <button
            type="button"
            className="secondary"
            disabled={loading}
            onClick={() => void handleTestAdminLogin()}
          >
            Continue as Admin (Testing)
          </button>
        </form>
      </div>
    </div>
  )
}
