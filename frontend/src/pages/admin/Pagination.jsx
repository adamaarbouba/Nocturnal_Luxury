// Ports Laravel's paginator links() for admin pages, restyled in the Nocturnal Luxury glass language.
export default function Pagination({ paginator, onPage }) {
  if (!paginator || paginator.last_page <= 1) return null

  const { current_page: current, last_page: last } = paginator
  const pages = Array.from({ length: last }, (_, i) => i + 1)

  const base = 'press flex items-center justify-center min-w-10 h-10 px-3 rounded-xl border text-xs font-bold uppercase tracking-widest transition-all duration-300'
  const idle = 'border-[#EAD3CD]/12 bg-[#1A1515]/30 text-[#CFCBCA] hover:border-[#b58290]/60 hover:text-[#EAD3CD] hover:bg-[#A0717F]/10 cursor-pointer'
  const active = 'btn-rose border-transparent text-white cursor-default'
  const off = 'border-[#EAD3CD]/8 text-[#CFCBCA]/30 cursor-not-allowed'

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center gap-3">
      <ul className="flex gap-2 justify-center flex-wrap list-none p-0 m-0">
        <li>
          <button type="button" aria-label="Previous page" className={`${base} ${current === 1 ? off : idle}`} disabled={current === 1} onClick={() => onPage(current - 1)}>
            &lsaquo;
          </button>
        </li>
        {pages.map((p) => (
          <li key={p}>
            <button type="button" aria-current={p === current ? 'page' : undefined} className={`${base} ${p === current ? active : idle}`} disabled={p === current} onClick={() => onPage(p)}>
              {p}
            </button>
          </li>
        ))}
        <li>
          <button type="button" aria-label="Next page" className={`${base} ${current === last ? off : idle}`} disabled={current === last} onClick={() => onPage(current + 1)}>
            &rsaquo;
          </button>
        </li>
      </ul>
      <p className="text-[10px] uppercase text-[#CFCBCA]/50" style={{ letterSpacing: '0.24em' }}>Page {current} of {last}</p>
    </nav>
  )
}
