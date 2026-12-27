import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, createOrder, listCustomers, listOrders, listProducts, refundOrder } from '../api'
import Pagination from '../components/Pagination'
import type { CustomerResponse, OrderResponse, PaymentMethod, ProductResponse } from '../types'

interface CartItem {
  product: ProductResponse
  qty: number
}

export default function PosPage() {
  const [products, setProducts] = useState<ProductResponse[]>([])
  const [customers, setCustomers] = useState<CustomerResponse[]>([])
  const [orders, setOrders] = useState<OrderResponse[]>([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [cart, setCart] = useState<CartItem[]>([])

  const [customerId, setCustomerId] = useState<string>('')
  const [discountAmt, setDiscountAmt] = useState('0')
  const [amountPaid, setAmountPaid] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('CASH')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadAll() {
    try {
      const [p, c, o] = await Promise.all([listProducts(), listCustomers(), listOrders()])
      setProducts(p)
      setCustomers(c)
      setOrders(o)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load POS data')
    }
  }

  useEffect(() => {
    void loadAll()
  }, [])

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search)),
  )

  function addToCart(product: ProductResponse) {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) {
        if (existing.qty >= product.stockQty) return prev
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        )
      }
      if (product.stockQty < 1) return prev
      return [...prev, { product, qty: 1 }]
    })
  }

  function updateQty(productId: number, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === productId ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    )
  }

  const subtotal = cart.reduce((sum, i) => sum + i.product.sellPrice * i.qty, 0)
  const discount = Number(discountAmt) || 0
  const total = Math.max(0, subtotal - discount)

  async function handleCheckout(e: FormEvent) {
    e.preventDefault()
    if (cart.length === 0) return
    setError('')
    setSubmitting(true)
    try {
      const paid = amountPaid === '' ? total : Number(amountPaid)
      const created = await createOrder({
        customerId: customerId ? Number(customerId) : null,
        items: cart.map((i) => ({ productId: i.product.id, qty: i.qty })),
        discountAmt: discount,
        amountPaid: paid,
        method,
      })
      setOrders((prev) => [created, ...prev])
      setCart([])
      setDiscountAmt('0')
      setAmountPaid('')
      setCustomerId('')
      void loadAll()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Checkout failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRefund(id: number) {
    try {
      const updated = await refundOrder(id)
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)))
      void loadAll()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Refund failed')
    }
  }

  return (
    <>
      <div className="card">
        <h2>POS Checkout</h2>
        <input
          type="text"
          placeholder="Search by name, SKU, or barcode..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          style={{ width: '100%', marginBottom: 12 }}
        />
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.slice((page - 1) * pageSize, page * pageSize).map((p) => (
              <tr key={p.id}>
                <td>{p.sku}</td>
                <td>{p.name}</td>
                <td>{p.sellPrice}</td>
                <td>{p.stockQty}</td>
                <td>
                  <button
                    type="button"
                    disabled={p.stockQty < 1}
                    onClick={() => addToCart(p)}
                  >
                    Add
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalItems={filteredProducts.length} pageSize={pageSize} onPageChange={setPage} />
      </div>

      <div className="card">
        <h3>Cart</h3>
        {cart.length === 0 ? (
          <p>Cart is empty.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((i) => (
                <tr key={i.product.id}>
                  <td>{i.product.name}</td>
                  <td>{i.product.sellPrice}</td>
                  <td className="actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => updateQty(i.product.id, -1)}
                    >
                      -
                    </button>
                    <span>{i.qty}</span>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => updateQty(i.product.id, 1)}
                    >
                      +
                    </button>
                  </td>
                  <td>{(i.product.sellPrice * i.qty).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <form className="form-grid" style={{ marginTop: 16 }} onSubmit={handleCheckout}>
          <div>
            <strong>Subtotal:</strong> {subtotal.toFixed(2)} | <strong>Total:</strong>{' '}
            {total.toFixed(2)}
          </div>
          <label>
            Customer (optional for walk-in; required for partial/unpaid)
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Walk-in Customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>
          </label>
          <label>
            Discount
            <input
              type="number"
              step="0.01"
              min="0"
              value={discountAmt}
              onChange={(e) => setDiscountAmt(e.target.value)}
            />
          </label>
          <label>
            Amount Paid (leave blank for full {total.toFixed(2)})
            <input
              type="number"
              step="0.01"
              min="0"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder={total.toFixed(2)}
            />
          </label>
          <label>
            Payment Method
            <select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}>
              <option value="CASH">CASH</option>
              <option value="CARD">CARD</option>
              <option value="TRANSFER">TRANSFER</option>
            </select>
          </label>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={submitting || cart.length === 0}>
            {submitting ? 'Processing...' : 'Complete Order'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Recent Orders</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 10).map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td>{o.totalAmt}</td>
                <td>{o.amountPaid}</td>
                <td>{o.refunded ? 'REFUNDED' : o.paymentStatus}</td>
                <td>
                  {!o.refunded && (
                    <button
                      type="button"
                      className="danger"
                      onClick={() => void handleRefund(o.id)}
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} totalItems={filteredProducts.length} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </>
  )
}
