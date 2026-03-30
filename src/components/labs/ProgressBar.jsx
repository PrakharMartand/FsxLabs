import { motion } from 'framer-motion'

function getBarColor(percent) {
  if (percent >= 95) return 'bg-red-500'
  if (percent >= 85) return 'bg-amber-500'
  return 'bg-cyan-500'
}

function getGlow(percent) {
  if (percent >= 95) return 'shadow-red-500/30'
  if (percent >= 85) return 'shadow-amber-500/20'
  return 'shadow-cyan-500/20'
}

export default function ProgressBar({ percent, label, detail, showPulse = false }) {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium text-slate-300">{label}</span>
        <span
          className={`font-mono text-[13px] font-bold tabular-nums ${
            clamped >= 95 ? 'text-red-400' : clamped >= 85 ? 'text-amber-400' : 'text-cyan-400'
          }`}
        >
          {clamped.toFixed(1)}%
        </span>
      </div>

      <div className="relative h-3 overflow-hidden rounded-full bg-white/[0.04] ring-1 ring-white/[0.06]">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${getBarColor(clamped)} shadow-lg ${getGlow(clamped)}`}
          initial={{ width: '0%' }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />
        {showPulse && clamped >= 95 && (
          <motion.div
            className="absolute inset-0 rounded-full bg-red-500/15"
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>

      {detail && (
        <p className="text-[11px] text-slate-500">{detail}</p>
      )}
    </div>
  )
}
