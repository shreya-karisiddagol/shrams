export default function LoadingSpinner({ size = 'md', text = 'Loading...', fullPage = false }) {
  const sizes = { sm: 'h-5 w-5 border-2', md: 'h-9 w-9 border-[3px]', lg: 'h-12 w-12 border-4' }
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative">
        <div className={`animate-spin rounded-full border-white/10 border-t-primary-500 shadow-[0_0_26px_-4px_rgba(246,206,134,0.45)] ${sizes[size]}`} />
        <div className="absolute inset-0 rounded-full bg-primary-500/5 blur-xl" />
      </div>
      {text && (
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-mist-500">{text}</p>
      )}
    </div>
  )
  if (fullPage) {
    return <div className="flex min-h-screen items-center justify-center bg-transparent">{spinner}</div>
  }
  return <div className="flex items-center justify-center py-16">{spinner}</div>
}
