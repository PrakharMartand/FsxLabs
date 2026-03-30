import { motion } from 'framer-motion'
import CommandOutput from './CommandOutput'

export default function CommandHistory({ history }) {
  return (
    <div className="space-y-3">
      {history.map((entry, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="space-y-1"
        >
          <div className="font-mono text-[13px]">
            <span className="text-emerald-400">fsxlab@linux</span>
            <span className="text-slate-600">:</span>
            <span className="text-blue-400">~</span>
            <span className="text-slate-600">$ </span>
            <span className="text-slate-200">{entry.command}</span>
          </div>

          {entry.output && (
            <CommandOutput
              output={entry.output}
              animate={entry.animate}
              onComplete={entry.onAnimationComplete}
            />
          )}

          {entry.error && (
            <div className="font-mono text-[13px] text-red-400">
              {entry.error}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  )
}
