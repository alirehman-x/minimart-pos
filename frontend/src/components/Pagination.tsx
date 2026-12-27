interface PaginationProps {
  page: number
  totalItems: number
  pageSize?: number
  onPageChange: (page: number) => void
}

export default function Pagination({
  page,
  totalItems,
  pageSize = 10,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  return (
    <div className="actions" style={{ marginTop: 14, alignItems: 'center' }}>
      <button
        type="button"
        className="secondary"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>
      <span style={{ fontSize: 13, color: 'var(--muted)' }}>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="secondary"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  )
}
