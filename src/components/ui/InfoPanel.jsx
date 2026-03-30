import { motion, AnimatePresence } from 'framer-motion'
import Badge from './Badge'

const categoryColors = {
  disk: 'info',
  inode: 'warning',
  trace: 'error',
  mount: 'success',
  memory: 'info',
}

function parseMarkdownLine(text) {
  const parts = []
  const regex = /\*\*(.+?)\*\*/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    parts.push(
      <strong key={match.index} className="font-semibold text-slate-100">
        {match[1]}
      </strong>
    )
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

export default function InfoPanel({ command, explanation, category }) {
  return (
    <div className="sticky top-20 rounded-xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm">
      <div className="border-b border-white/[0.04] px-5 py-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-slate-200">Explanation</h3>
          {category && (
            <Badge variant={categoryColors[category] || 'info'}>
              {category}
            </Badge>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={command || 'empty'}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
          className="p-5"
        >
          {command ? (
            <div className="space-y-4">
              <code className="inline-block rounded-lg bg-[#0d1117] px-3 py-1.5 font-mono text-[13px] text-cyan-400 ring-1 ring-white/[0.06]">
                $ {command}
              </code>
              <div className="space-y-2.5 text-[13px] leading-relaxed text-slate-400">
                {explanation?.split('\n').map((line, i) => (
                  <p key={i}>{parseMarkdownLine(line)}</p>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-6 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.03] text-lg text-slate-600">
                ▸_
              </div>
              <p className="text-[13px] text-slate-500">
                Type a command in the terminal to see its explanation here.
              </p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
