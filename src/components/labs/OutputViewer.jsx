import { useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function OutputViewer({ logs, title = 'Live Output' }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#0d1117]">
      <div className="flex items-center gap-2 border-b border-white/[0.04] bg-white/[0.02] px-4 py-2.5">
        <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-emerald-400" />
        <span className="font-mono text-[11px] text-slate-500">{title}</span>
      </div>
      <div
        ref={scrollRef}
        className="max-h-72 min-h-[200px] overflow-y-auto p-4 font-mono text-[11px] leading-[1.8]"
      >
        <AnimatePresence initial={false}>
          {logs.map((log, i) => (
            <motion.div
              key={`${i}-${log.text}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.1 }}
              className={`${
                log.type === 'error'
                  ? 'text-red-400'
                  : log.type === 'warn'
                    ? 'text-amber-400'
                    : log.type === 'success'
                      ? 'text-emerald-400'
                      : 'text-slate-400'
              }`}
            >
              <span className="mr-2 text-slate-600">{log.timestamp}</span>
              {log.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
