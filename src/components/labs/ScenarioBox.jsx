import { motion } from 'framer-motion'

export default function ScenarioBox({ title, description, icon = '⚠' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] p-4"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-lg ring-1 ring-amber-500/15">
          {icon}
        </span>
        <div>
          <h3 className="text-[13px] font-semibold text-amber-300">{title}</h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">{description}</p>
        </div>
      </div>
    </motion.div>
  )
}
