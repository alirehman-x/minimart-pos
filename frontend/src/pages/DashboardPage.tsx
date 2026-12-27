import { Link } from 'react-router-dom'
import { useAuth } from '../auth'

export default function DashboardPage() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="card">
      <h2>Dashboard</h2>
      <p>
        Logged in as <strong>{user.name}</strong> ({user.role})
      </p>

      <h3>Available Modules</h3>
      <ul>
        <li>
          <Link to="/pos">POS Checkout (All roles)</Link>
        </li>
        <li>
          <Link to="/customers">Customers &amp; Store Credit (All roles)</Link>
        </li>
        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <>
            <li>
              <Link to="/products">Inventory &amp; Products (Admin / Manager)</Link>
            </li>
            <li>
              <Link to="/analytics">Sales &amp; Profit Analytics (Admin / Manager)</Link>
            </li>
          </>
        )}
        {user.role === 'ADMIN' && (
          <li>
            <Link to="/users">Staff &amp; User Management (Admin)</Link>
          </li>
        )}
      </ul>
    </div>
  )
}
