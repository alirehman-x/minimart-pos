import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, createCustomer, listCustomers, repayCustomer } from '../api'
import Pagination from '../components/Pagination'
import type { CustomerResponse, PaymentMethod } from '../types'

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerResponse[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadCustomers() {
    setLoading(true)
    setError('')
    try {
      setCustomers(await listCustomers())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCustomers()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const created = await createCustomer({ name: name.trim(), phone: phone.trim() })
      setCustomers((prev) => [...prev, created])
      setName('')
      setPhone('')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create customer')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRepay(c: CustomerResponse) {
    const raw = window.prompt(`Repayment amount for ${c.name} (balance: ${c.currentBalance}):`)
    if (!raw) return
    const amount = Number(raw)
    if (Number.isNaN(amount) || amount <= 0) {
      alert('Enter a valid positive amount')
      return
    }
    const methodRaw = window.prompt('Method (CASH, CARD, TRANSFER):', 'CASH')?.toUpperCase()
    const method: PaymentMethod =
      methodRaw === 'CARD' || methodRaw === 'TRANSFER' ? methodRaw : 'CASH'
    try {
      const updated = await repayCustomer(c.id, amount, method)
      setCustomers((prev) => prev.map((item) => (item.id === c.id ? updated : item)))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Repayment failed')
    }
  }

  return (
    <>
      <div className="card">
        <h2>Add Customer</h2>
        <form className="form-grid" onSubmit={handleCreate}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Phone (12 digits)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="923001234567"
              required
            />
          </label>
          {formError && <div className="error">{formError}</div>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Customer'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Customers &amp; Store Credit</h2>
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
                <th>Unpaid Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.slice((page - 1) * pageSize, page * pageSize).map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>{c.currentBalance}</td>
                  <td>
                    {c.currentBalance > 0 && (
                      <button type="button" onClick={() => void handleRepay(c)}>
                        Record Repayment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} totalItems={customers.length} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </>
  )
}
