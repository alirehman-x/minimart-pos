import { useEffect, useState, type FormEvent } from 'react'
import { activateUser, ApiError, createUser, deactivateUser, listUsers, updateUser } from '../api'
import Pagination from '../components/Pagination'
import type { Role, UserResponse } from '../types'

const ROLES: Role[] = ['ADMIN', 'MANAGER', 'CASHIER']

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Create form state
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [cnic, setCnic] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('CASHIER')
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)

  // Edit state
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editRole, setEditRole] = useState<Role>('CASHIER')

  async function loadUsers() {
    setLoading(true)
    setError('')
    try {
      setUsers(await listUsers())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    setFieldErrors({})
    setSubmitting(true)
    try {
      const created = await createUser({
        name: name.trim(),
        phone: phone.trim(),
        cnic: cnic.trim(),
        password,
        role,
      })
      setUsers((prev) => [...prev, created])
      setName('')
      setPhone('')
      setCnic('')
      setPassword('')
      setRole('CASHIER')
    } catch (err) {
      if (err instanceof ApiError) {
        setFormError(err.message)
        if (err.fields) setFieldErrors(err.fields)
      } else {
        setFormError('Failed to create user')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(u: UserResponse) {
    setEditingId(u.id)
    setEditName(u.name)
    setEditRole(u.role)
  }

  async function handleUpdate(id: number) {
    try {
      const updated = await updateUser(id, { name: editName.trim(), role: editRole })
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
      setEditingId(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update user')
    }
  }

  async function handleDeactivate(id: number) {
    try {
      const updated = await deactivateUser(id)
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to deactivate user')
    }
  }

  async function handleActivate(id: number) {
    try {
      const updated = await activateUser(id)
      setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to activate user')
    }
  }

  return (
    <>
      <div className="card">
        <h2>Create Staff User</h2>
        <form className="form-grid" onSubmit={handleCreate}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
            {fieldErrors.name && <span className="error">{fieldErrors.name}</span>}
          </label>
          <label>
            Phone (12 digits)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="923001234567"
              required
            />
            {fieldErrors.phone && <span className="error">{fieldErrors.phone}</span>}
          </label>
          <label>
            CNIC (13 digits)
            <input
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="1234512345671"
              required
            />
            {fieldErrors.cnic && <span className="error">{fieldErrors.cnic}</span>}
          </label>
          <label>
            Password (min 8 chars)
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {fieldErrors.password && <span className="error">{fieldErrors.password}</span>}
          </label>
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          {formError && <div className="error">{formError}</div>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create User'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Staff Users</h2>
        {error && <div className="error">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>CNIC</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.slice((page - 1) * pageSize, page * pageSize).map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    {editingId === u.id ? (
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} />
                    ) : (
                      u.name
                    )}
                  </td>
                  <td>{u.phone}</td>
                  <td>{u.cnic}</td>
                  <td>
                    {editingId === u.id ? (
                      <select value={editRole} onChange={(e) => setEditRole(e.target.value as Role)}>
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    ) : (
                      u.role
                    )}
                  </td>
                  <td>{u.active ? 'Active' : 'Inactive'}</td>
                  <td className="actions">
                    {editingId === u.id ? (
                      <>
                        <button type="button" onClick={() => void handleUpdate(u.id)}>
                          Save
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="secondary" onClick={() => startEdit(u)}>
                          Edit
                        </button>
                        {u.active ? (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => void handleDeactivate(u.id)}
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleActivate(u.id)}
                          >
                            Activate
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} totalItems={users.length} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </>
  )
}
