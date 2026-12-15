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
        <li>POS Checkout (All roles — coming in next milestone)</li>
        <li>Customers &amp; Store Credit (All roles — coming in next milestone)</li>
        {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
          <>
            <li>
              <Link to="/products">Inventory &amp; Products (Admin / Manager)</Link>
            </li>
            <li>Sales &amp; Profit Analytics (Admin / Manager — coming in next milestone)</li>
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
