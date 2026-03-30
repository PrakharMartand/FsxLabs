import { motion } from 'framer-motion'

export default function ToggleSwitch({ enabled, onToggle, label, sublabel }) {
  return (
    <button
      onClick={onToggle}
      className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-left transition-colors duration-200 hover:bg-white/[0.04]"
    >
      <div>
        <span className="text-[13px] font-medium text-slate-200">{label}</span>
        {sublabel && (
          <span className="ml-2 text-[11px] text-slate-500">{sublabel}</span>
        )}
      </div>
      <div
        className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${
          enabled ? 'bg-red-500' : 'bg-slate-600'
        }`}
      >
        <motion.div
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm"
          animate={{ x: enabled ? 20 : 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </div>
    </button>
  )
}
