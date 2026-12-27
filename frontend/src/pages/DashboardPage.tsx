import { Link } from 'react-router-dom'
import { useAuth } from '../auth'

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p style={{ color: '#94a3b8', marginTop: 0 }}>
        Signed in as <strong style={{ color: '#ff7a1a' }}>{user.name}</strong> ({user.role})
      </p>

      <div className="module-grid">
        <Link to="/pos" className="module-card">
          <h3>POS Checkout</h3>
          <p>Scan/search products, apply discounts, process payments &amp; refunds.</p>
        </Link>

        <Link to="/customers" className="module-card">
          <h3>Customers &amp; Credit</h3>
          <p>Manage repeat customers, unpaid borrow balances &amp; repayments.</p>
        </Link>

        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <>
            <Link to="/products" className="module-card">
              <h3>Inventory</h3>
              <p>Add products, bulk CSV import, restock &amp; low-stock alerts.</p>
            </Link>
            <Link to="/analytics" className="module-card">
              <h3>Analytics</h3>
              <p>Revenue, cost, profit margins &amp; unpaid credit overview.</p>
            </Link>
          </>
        )}

        {user.role === 'ADMIN' && (
          <Link to="/users" className="module-card">
            <h3>Staff &amp; Users</h3>
            <p>Create staff accounts, assign roles &amp; activate/deactivate access.</p>
          </Link>
        )}
      </div>
    </div>
  )
}
