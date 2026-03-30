import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function CodeBlock({ children, language = 'bash' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(children).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [children])

  return (
    <div className="group overflow-hidden rounded-xl border border-white/[0.06] bg-[#0d1117] transition-colors duration-200 hover:border-white/[0.1]">
      <div className="flex items-center justify-between border-b border-white/[0.04] px-4 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-500 transition-colors duration-150 hover:bg-white/[0.06] hover:text-slate-300"
        >
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.span
                key="check"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className="text-emerald-400"
              >
                ✓ Copied
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
              >
                Copy
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-300">
        <code>{children}</code>
      </pre>
    </div>
  )
}
