import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LabContainer, ScenarioBox, OutputViewer } from '../../../components/labs'
import { CodeBlock } from '../../../components/ui'
import { SplitView } from '../../../components/layout'

const SCENARIO = {
  title: 'Data Corruption from Concurrent Writes',
  description:
    'Multiple threads write to the same file without synchronization. Interleaved writes produce garbled data, partial lines, and silent corruption that only surfaces downstream.',
  icon: '⚡',
}

const REPRODUCE_CODE = `# Simulate concurrent writes to a single file
for i in $(seq 1 4); do
  (for j in $(seq 1 100); do
    echo "Thread-$i: line $j data=$(date +%s%N)" >> /tmp/shared.log
  done) &
done
wait

# Check for interleaved/corrupted lines
grep -c "^Thread-" /tmp/shared.log
wc -l /tmp/shared.log
# Lines may be merged or split mid-write`

const TEACHING = [
  { key: 'what', title: 'What is happening?', icon: '🔍', color: 'cyan',
    content: 'POSIX write() is NOT atomic for large buffers. When multiple processes write to the same file, the kernel may interleave their data mid-line. O_APPEND helps for small writes (< PIPE_BUF = 4096 bytes), but multi-line or large writes can still corrupt.' },
  { key: 'why', title: 'Why it matters', icon: '⚡', color: 'amber',
    content: 'Log aggregation pipelines (ELK, Splunk) parse line-by-line. Corrupted lines break parsers, cause alert storms, and mask real errors. In databases, concurrent writes without proper locking cause data loss.' },
  { key: 'sdet', title: 'How SDET tests this', icon: '🧪', color: 'emerald',
    content: 'Spawn N threads writing to the same log/file path. Assert: (1) line count matches expected, (2) no partial/merged lines, (3) file locking (flock) prevents interleaving, (4) checksums match for structured data.' },
]

function makeFileGrid(threads, corrupted) {
  const rows = 12
  const cols = 32
  const grid = []
  const colors = ['text-cyan-400', 'text-amber-400', 'text-emerald-400', 'text-purple-400', 'text-rose-400', 'text-blue-400', 'text-pink-400', 'text-teal-400']

  for (let r = 0; r < rows; r++) {
    const row = []
    if (corrupted && Math.random() < 0.3 * (threads / 8)) {
      for (let c = 0; c < cols; c++) {
        const t = Math.floor(Math.random() * threads)
        row.push({ char: '█', color: colors[t % colors.length], corrupted: true })
      }
    } else {
      const owner = r % threads
      for (let c = 0; c < cols; c++) {
        row.push({ char: '░', color: colors[owner % colors.length], corrupted: false })
      }
    }
    grid.push(row)
  }
  return grid
}

export default function ConcurrentWritesLab() {
  const [threads, setThreads] = useState(2)
  const [isRunning, setIsRunning] = useState(false)
  const [logs, setLogs] = useState([])
  const [grid, setGrid] = useState(() => makeFileGrid(2, false))
  const [corruptionCount, setCorruptionCount] = useState(0)
  const intervalRef = useRef(null)

  const ts = () => {
    const d = new Date()
    return d.toLocaleTimeString('en-US', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
  }

  const startSim = useCallback(() => {
    setIsRunning(true)
    setCorruptionCount(0)
    setLogs([{ timestamp: ts(), text: `▶ Starting ${threads} concurrent writers`, type: 'success' }])
  }, [threads])

  const resetSim = useCallback(() => {
    setIsRunning(false)
    setLogs([])
    setGrid(makeFileGrid(threads, false))
    setCorruptionCount(0)
    clearInterval(intervalRef.current)
  }, [threads])

  useEffect(() => {
    if (!isRunning) return
    let tick = 0

    intervalRef.current = setInterval(() => {
      tick++
      const hasCorruption = threads > 1 && Math.random() < (threads / 12)
      const newGrid = makeFileGrid(threads, true)
      setGrid(newGrid)

      if (hasCorruption) {
        setCorruptionCount(p => p + 1)
        const victims = [`Thread-${Math.floor(Math.random() * threads) + 1}`, `Thread-${Math.floor(Math.random() * threads) + 1}`]
        setLogs(p => {
          const next = [...p, {
            timestamp: ts(),
            text: `CORRUPTION: Interleaved write between ${victims[0]} and ${victims[1]} at offset 0x${(tick * 4096).toString(16)}`,
            type: 'error',
          }]
          return next.length > 60 ? next.slice(-40) : next
        })
      } else {
        const t = Math.floor(Math.random() * threads) + 1
        setLogs(p => {
          const next = [...p, {
            timestamp: ts(),
            text: `Thread-${t}: write(fd=3, buf="data_${tick}", count=${64 + Math.floor(Math.random() * 200)}) = OK`,
            type: 'info',
          }]
          return next.length > 60 ? next.slice(-40) : next
        })
      }
    }, 400)

    return () => clearInterval(intervalRef.current)
  }, [isRunning, threads])

  useEffect(() => {
    if (!isRunning) setGrid(makeFileGrid(threads, false))
  }, [threads, isRunning])

  return (
    <LabContainer
      title="Concurrent Writes"
      subtitle="Visualize data corruption when multiple threads write without synchronization"
      badge="Lab"
    >
      <SplitView
        ratio="40/60"
        left={
          <div className="space-y-5">
            <ScenarioBox title={SCENARIO.title} description={SCENARIO.description} icon={SCENARIO.icon} />

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Thread Count</h4>
              <div className="space-y-2">
                <input
                  type="range"
                  min={1} max={8} value={threads}
                  onChange={(e) => setThreads(Number(e.target.value))}
                  disabled={isRunning}
                  className="w-full accent-cyan-500"
                />
                <div className="flex justify-between text-xs text-slate-500">
                  {[1,2,3,4,5,6,7,8].map(n => (
                    <span key={n} className={n === threads ? 'font-bold text-cyan-400' : ''}>{n}</span>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500">
                {threads === 1 ? 'Single thread — no corruption possible' : `${threads} threads writing to /tmp/shared.log simultaneously`}
              </p>
            </div>

            <div className="flex gap-3">
              <button onClick={isRunning ? resetSim : startSim}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${isRunning ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400'}`}>
                {isRunning ? '↺ Reset' : '▶ Run Writers'}
              </button>
              {corruptionCount > 0 && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 ring-1 ring-red-500/30">
                  {corruptionCount} corruptions detected
                </motion.div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reproduce Script</h4>
              <CodeBlock language="bash">{REPRODUCE_CODE}</CodeBlock>
            </div>

            <div className="space-y-3">
              {TEACHING.map(b => (
                <motion.div key={b.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                  className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-base">{b.icon}</span>
                    <div>
                      <h4 className={`text-sm font-semibold ${b.color === 'cyan' ? 'text-cyan-400' : b.color === 'amber' ? 'text-amber-400' : 'text-emerald-400'}`}>{b.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{b.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        }
        right={
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">File Content Visualization</h3>
                <span className="text-xs text-slate-500">/tmp/shared.log</span>
              </div>
              <div className="overflow-hidden rounded-lg bg-[#0d1117] p-3 font-mono text-[10px] leading-tight">
                <AnimatePresence mode="wait">
                  <motion.div key={isRunning ? 'running' : 'idle'} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {grid.map((row, ri) => (
                      <div key={ri} className="flex">
                        {row.map((cell, ci) => (
                          <motion.span
                            key={ci}
                            className={`${cell.color} ${cell.corrupted ? 'opacity-90' : 'opacity-40'}`}
                            animate={cell.corrupted ? { opacity: [0.5, 1, 0.5] } : {}}
                            transition={cell.corrupted ? { duration: 0.6, repeat: Infinity } : {}}
                          >
                            {cell.char}
                          </motion.span>
                        ))}
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                {Array.from({ length: threads }, (_, i) => {
                  const colors = ['bg-cyan-400', 'bg-amber-400', 'bg-emerald-400', 'bg-purple-400', 'bg-rose-400', 'bg-blue-400', 'bg-pink-400', 'bg-teal-400']
                  return (
                    <div key={i} className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${colors[i % colors.length]}`} />
                      <span className="text-slate-500">Thread-{i + 1}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <OutputViewer logs={logs} title="System Calls" />
          </div>
        }
      />
    </LabContainer>
  )
}
