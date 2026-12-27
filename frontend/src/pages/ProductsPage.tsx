import { useEffect, useState, type FormEvent } from 'react'
import {
  ApiError,
  createProduct,
  deactivateProduct,
  listProducts,
  restockProduct,
  updateProductPrices,
} from '../api'
import { useAuth } from '../auth'
import Pagination from '../components/Pagination'
import type { ProductResponse } from '../types'

export default function ProductsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [products, setProducts] = useState<ProductResponse[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 10
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Create form
  const [sku, setSku] = useState('')
  const [barcode, setBarcode] = useState('')
  const [name, setName] = useState('')
  const [costPrice, setCostPrice] = useState('')
  const [sellPrice, setSellPrice] = useState('')
  const [stockQty, setStockQty] = useState('0')
  const [reorderLevel, setReorderLevel] = useState('5')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [csvStatus, setCsvStatus] = useState('')

  // Price edit state (ADMIN only)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editCost, setEditCost] = useState('')
  const [editSell, setEditSell] = useState('')

  async function loadProducts() {
    setLoading(true)
    setError('')
    try {
      setProducts(await listProducts())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadProducts()
  }, [])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const created = await createProduct({
        sku: sku.trim(),
        barcode: barcode.trim() || undefined,
        name: name.trim(),
        costPrice: Number(costPrice),
        sellPrice: Number(sellPrice),
        stockQty: Number(stockQty),
        reorderLevel: Number(reorderLevel),
      })
      setProducts((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
      setSku('')
      setBarcode('')
      setName('')
      setCostPrice('')
      setSellPrice('')
      setStockQty('0')
      setReorderLevel('5')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create product')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRestock(id: number) {
    const raw = window.prompt('Enter quantity to add:', '10')
    if (!raw) return
    const qty = Number(raw)
    if (!Number.isInteger(qty) || qty < 1) {
      alert('Quantity must be a positive whole number')
      return
    }
    try {
      const updated = await restockProduct(id, qty)
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to restock')
    }
  }

  function startEditPrice(p: ProductResponse) {
    setEditingId(p.id)
    setEditCost(String(p.costPrice))
    setEditSell(String(p.sellPrice))
  }

  async function handleSavePrice(id: number) {
    try {
      const updated = await updateProductPrices(id, {
        costPrice: Number(editCost),
        sellPrice: Number(editSell),
      })
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)))
      setEditingId(null)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update prices')
    }
  }

  async function handleDeactivate(id: number) {
    try {
      await deactivateProduct(id)
      setProducts((prev) => prev.filter((p) => p.id !== id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to deactivate product')
    }
  }

  async function handleCsvImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCsvStatus('Importing...')
    const text = await file.text()
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
    const startIdx = lines[0]?.toLowerCase().startsWith('sku,') ? 1 : 0
    let added = 0
    let failed = 0

    for (let i = startIdx; i < lines.length; i++) {
      const [skuVal, barcodeVal, nameVal, costVal, sellVal, stockVal, reorderVal] =
        lines[i].split(',').map((s) => s.trim())
      if (!skuVal || !nameVal) continue
      try {
        const created = await createProduct({
          sku: skuVal,
          barcode: barcodeVal || undefined,
          name: nameVal,
          costPrice: Number(costVal),
          sellPrice: Number(sellVal),
          stockQty: Number(stockVal || 0),
          reorderLevel: Number(reorderVal || 5),
        })
        setProducts((prev) => [...prev, created])
        added++
      } catch {
        failed++
      }
    }
    setCsvStatus(`CSV import done: ${added} added, ${failed} skipped/failed.`)
    e.target.value = ''
  }

  return (
    <>
      <div className="card">
        <h2>Add Product</h2>
        <form className="form-grid" onSubmit={handleCreate}>
          <label>
            SKU
            <input value={sku} onChange={(e) => setSku(e.target.value)} required />
          </label>
          <label>
            Barcode (optional)
            <input value={barcode} onChange={(e) => setBarcode(e.target.value)} />
          </label>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Cost Price
            <input
              type="number"
              step="0.01"
              min="0"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              required
            />
          </label>
          <label>
            Sell Price
            <input
              type="number"
              step="0.01"
              min="0"
              value={sellPrice}
              onChange={(e) => setSellPrice(e.target.value)}
              required
            />
          </label>
          <label>
            Initial Stock
            <input
              type="number"
              min="0"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              required
            />
          </label>
          <label>
            Reorder Level
            <input
              type="number"
              min="0"
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              required
            />
          </label>
          {formError && <div className="error">{formError}</div>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Product'}
          </button>
        </form>
        <div style={{ marginTop: 16 }}>
          <label>
            Add through CSV (sku,barcode,name,costPrice,sellPrice,stockQty,reorderLevel)
            <input type="file" accept=".csv,text/csv" onChange={(e) => void handleCsvImport(e)} />
          </label>
          {csvStatus && <p>{csvStatus}</p>}
        </div>
      </div>

      <div className="card">
        <h2>Inventory</h2>
        {error && <div className="error">{error}</div>}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Cost</th>
                <th>Sell</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.slice((page - 1) * pageSize, page * pageSize).map((p) => (
                <tr key={p.id}>
                  <td>{p.sku}</td>
                  <td>
                    {p.name}
                    {p.lowStock && (
                      <span className="error" style={{ marginLeft: 8 }}>
                        (Low stock)
                      </span>
                    )}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input
                        type="number"
                        step="0.01"
                        style={{ width: 80 }}
                        value={editCost}
                        onChange={(e) => setEditCost(e.target.value)}
                      />
                    ) : (
                      p.costPrice
                    )}
                  </td>
                  <td>
                    {editingId === p.id ? (
                      <input
                        type="number"
                        step="0.01"
                        style={{ width: 80 }}
                        value={editSell}
                        onChange={(e) => setEditSell(e.target.value)}
                      />
                    ) : (
                      p.sellPrice
                    )}
                  </td>
                  <td>{p.stockQty}</td>
                  <td className="actions">
                    <button type="button" onClick={() => void handleRestock(p.id)}>
                      Restock
                    </button>
                    {isAdmin &&
                      (editingId === p.id ? (
                        <>
                          <button type="button" onClick={() => void handleSavePrice(p.id)}>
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
                        <button
                          type="button"
                          className="secondary"
                          onClick={() => startEditPrice(p)}
                        >
                          Edit Price
                        </button>
                      ))}
                    <button
                      type="button"
                      className="danger"
                      onClick={() => void handleDeactivate(p.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} totalItems={products.length} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </>
  )
}
