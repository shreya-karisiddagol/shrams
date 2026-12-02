import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
    if (totalPages <= 5) return i + 1
    if (page <= 3) return i + 1
    if (page >= totalPages - 2) return totalPages - 4 + i
    return page - 2 + i
  })

  const base =
    'grid h-9 min-w-9 place-items-center rounded-xl border px-2 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-35'

  return (
    <div className="mt-5 flex items-center justify-center gap-1.5">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className={`${base} border-white/10 bg-ink-800 text-mist-300 hover:border-white/20 hover:text-mist-50`}
        aria-label="Previous page"
      >
        <ChevronLeftIcon className="h-4 w-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`${base} ${
            p === page
              ? 'border-primary-500/50 bg-primary-500/15 text-primary-500'
              : 'border-white/10 bg-ink-800 text-mist-400 hover:border-white/20 hover:text-mist-100'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className={`${base} border-white/10 bg-ink-800 text-mist-300 hover:border-white/20 hover:text-mist-50`}
        aria-label="Next page"
      >
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </div>
  )
}
