import { MagnifyingGlassIcon } from '@heroicons/react/24/outline'

export default function SearchBar({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-500" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-ink-900/80 py-2.5 pl-10 pr-4 text-sm text-mist-50 placeholder-mist-500 shadow-inner shadow-black/20 outline-none transition-all focus:border-primary-500/60 focus:ring-2 focus:ring-primary-500/15"
      />
    </div>
  )
}
