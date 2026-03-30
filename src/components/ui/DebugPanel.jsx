import { motion, AnimatePresence } from 'framer-motion'
import { useDebug } from '../../context/DebugContext'

export default function DebugPanel() {
  const { debugMode, toggleDebug, failures, toggleFailure, debugLogs } = useDebug()

  return (
    <>
      {/* Floating debug toggle */}
      <button
        onClick={toggleDebug}
        className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-semibold shadow-xl transition-all duration-200 ${
          debugMode
            ? 'bg-red-500 text-white shadow-red-500/25 ring-2 ring-red-400/40 hover:bg-red-400'
            : 'bg-slate-800/90 text-slate-400 shadow-black/30 ring-1 ring-white/[0.06] backdrop-blur hover:text-slate-200 hover:ring-white/[0.1]'
        }`}
      >
        <span className={`h-[6px] w-[6px] rounded-full ${debugMode ? 'animate-pulse bg-white' : 'bg-slate-500'}`} />
        {debugMode ? 'Debug ON' : 'Debug Mode'}
      </button>

      {/* Failure injection panel */}
      <AnimatePresence>
        {debugMode && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="fixed right-5 bottom-[60px] z-50 w-72 overflow-hidden rounded-xl border border-red-500/20 bg-slate-900/95 shadow-2xl shadow-black/40 backdrop-blur-xl"
          >
            <div className="border-b border-red-500/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="h-[6px] w-[6px] animate-pulse rounded-full bg-red-500" />
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-red-400">Failure Injection</span>
              </div>
            </div>

            <div className="space-y-0.5 p-2">
              {Object.entries(failures).map(([key, f]) => (
                <button
                  key={key}
                  onClick={() => toggleFailure(key)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left transition-all duration-150 ${
                    f.active
                      ? 'bg-red-500/10 ring-1 ring-red-500/20'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.04] text-sm">{f.icon}</span>
                  <span className={`flex-1 text-[12px] ${f.active ? 'font-medium text-red-400' : 'text-slate-400'}`}>
                    {f.label}
                  </span>
                  <span className={`h-3 w-3 rounded-full border-2 transition-all duration-200 ${
                    f.active ? 'border-red-400 bg-red-400 shadow-sm shadow-red-500/30' : 'border-slate-600 bg-transparent'
                  }`} />
                </button>
              ))}
            </div>

            {debugLogs.length > 0 && (
              <div className="border-t border-white/[0.04] p-3">
                <div className="max-h-24 space-y-0.5 overflow-y-auto font-mono text-[10px] leading-[1.6]">
                  {debugLogs.slice(-6).map((log, i) => (
                    <div key={i} className={log.type === 'error' ? 'text-red-400' : 'text-emerald-400'}>
                      <span className="text-slate-600">{log.timestamp}</span> {log.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
