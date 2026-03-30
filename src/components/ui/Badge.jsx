const variants = {
  success: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
  error: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
  warning: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20',
  info: 'bg-cyan-500/10 text-cyan-400 ring-1 ring-cyan-500/20',
}

export default function Badge({ variant = 'info', children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${variants[variant]}`}>
      {children}
    </span>
  )
}
