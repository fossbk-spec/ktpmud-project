export default function Pager({ total, page, size, onPage, label = 'lịch hẹn' }) {
  const pages = Math.max(1, Math.ceil(total / size))
  const from = total ? (page - 1) * size + 1 : 0
  const to = Math.min(total, page * size)
  return (
    <div className="pager">
      <span>Hiển thị {from}–{to} trên tổng số {total} {label}</span>
      <div>
        <button disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Trang trước">‹</button>
        {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
          <button key={p} className={p === page ? 'on' : ''} onClick={() => onPage(p)}>{p}</button>
        ))}
        <button disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Trang sau">›</button>
      </div>
    </div>
  )
}
