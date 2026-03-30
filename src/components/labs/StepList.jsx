import { motion } from 'framer-motion'

export default function StepList({ steps, activeStep = -1 }) {
  return (
    <div className="space-y-2.5">
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        Incident Timeline
      </h4>
      <ol className="space-y-1.5">
        {steps.map((step, i) => {
          const isActive = i === activeStep
          const isPast = i < activeStep

          return (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              className="flex items-start gap-2.5"
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 ${
                  isActive
                    ? 'bg-cyan-500 text-slate-900 shadow-md shadow-cyan-500/30'
                    : isPast
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-white/[0.04] text-slate-500'
                }`}
              >
                {isPast ? '✓' : i + 1}
              </span>
              <span
                className={`text-[13px] transition-colors duration-200 ${
                  isActive
                    ? 'font-medium text-slate-100'
                    : isPast
                      ? 'text-slate-400'
                      : 'text-slate-500'
                }`}
              >
                {step}
              </span>
            </motion.li>
          )
        })}
      </ol>
    </div>
  )
}
