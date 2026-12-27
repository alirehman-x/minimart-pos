import { useEffect, useState } from 'react'
import { getAnalyticsSummary } from '../api'
import type { AnalyticsResponse } from '../types'

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    void getAnalyticsSummary()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load analytics'))
  }, [])

  return (
    <div className="card">
      <h2>Sales &amp; Profit Analytics</h2>
      {error && <div className="error">{error}</div>}
      {!data ? (
        <p>Loading...</p>
      ) : (
        <table>
          <tbody>
            <tr>
              <th>Completed Orders</th>
              <td>{data.totalOrders}</td>
            </tr>
            <tr>
              <th>Total Revenue</th>
              <td>{data.totalRevenue}</td>
            </tr>
            <tr>
              <th>Total Cost</th>
              <td>{data.totalCost}</td>
            </tr>
            <tr>
              <th>Total Profit</th>
              <td>{data.totalProfit}</td>
            </tr>
            <tr>
              <th>Total Unpaid Store Credit</th>
              <td>{data.totalUnpaidCredit}</td>
            </tr>
            <tr>
              <th>Low-Stock Products</th>
              <td>{data.lowStockCount}</td>
            </tr>
          </tbody>
        </table>
      )}
    </div>
  )
}
