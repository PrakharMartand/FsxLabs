import { useState, useEffect, useCallback, useRef } from 'react'
import { motion } from 'framer-motion'
import { LabContainer, ScenarioBox, ProgressBar, OutputViewer } from '../../../components/labs'
import { CodeBlock } from '../../../components/ui'
import { SplitView } from '../../../components/layout'

const SCENARIO = {
  title: 'File Descriptor Leak → Process Crash',
  description:
    'A long-running service opens files/sockets but never closes them. The FD counter climbs toward the kernel limit (ulimit -n). Once exhausted, new connections fail, health checks break, and the service crashes.',
  icon: '🔓',
}

const FD_LIMIT = 1024

const REPRODUCE_CODE = `# Check current FD limit
ulimit -n
# Default: 1024

# See open FDs for a process
ls -la /proc/$(pidof myapp)/fd | wc -l
lsof -p $(pidof myapp) | wc -l

# Simulate FD leak in bash
for i in $(seq 1 1100); do
  exec {fd}>/dev/null  # Open FD, never close
  echo "Opened FD $fd (total: $i)"
done
# Will fail near 1024 with: "Too many open files"

# Monitor over time
watch -n1 'ls /proc/$(pidof myapp)/fd | wc -l'`

const TEACHING = [
  { key: 'what', title: 'What is happening?', icon: '🔍', color: 'cyan',
    content: 'Every open(), socket(), pipe(), or accept() allocates a file descriptor from a per-process table. The kernel enforces a soft limit (ulimit -n, default 1024). When exhausted, all subsequent open/socket calls return EMFILE (Too many open files). This is a resource leak — the process equivalent of a memory leak.' },
  { key: 'why', title: 'Why it matters', icon: '⚡', color: 'amber',
    content: 'FD leaks are insidious — the service runs fine for hours/days, then suddenly fails. Database connections, HTTP keep-alives, log file handles, temp files — any unclosed resource contributes. Symptoms: intermittent 500 errors, connection refused, log writes failing.' },
  { key: 'sdet', title: 'How SDET tests this', icon: '🧪', color: 'emerald',
    content: 'Run a long-duration soak test. Monitor /proc/<pid>/fd count over time. Assert: (1) FD count is stable (not monotonically increasing), (2) FD count after load returns to baseline, (3) service handles EMFILE gracefully (503, not crash), (4) set ulimit -n low (e.g., 256) to accelerate leak detection.' },
]

const FD_TYPES = ['socket', 'pipe', 'file', 'eventfd', 'timerfd', 'socket', 'file', 'socket']

export default function FdLeakLab() {
  const [fdCount, setFdCount] = useState(12)
  const [isRunning, setIsRunning] = useState(false)
  const [hasCrashed, setHasCrashed] = useState(false)
  const [logs, setLogs] = useState([])
  const [leakRate, setLeakRate] = useState(3)
  const [fdList, setFdList] = useState([])
  const intervalRef = useRef(null)

  const ts = () => {
    const d = new Date()
    return d.toLocaleTimeString('en-US', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
  }

  const startSim = useCallback(() => {
    setIsRunning(true)
    setHasCrashed(false)
    setFdCount(12)
    setFdList([])
    setLogs([{ timestamp: ts(), text: `▶ Service started — PID 24601, ulimit -n = ${FD_LIMIT}`, type: 'success' }])
  }, [])

  const resetSim = useCallback(() => {
    setIsRunning(false)
    setHasCrashed(false)
    setFdCount(12)
    setFdList([])
    setLogs([])
    clearInterval(intervalRef.current)
  }, [])

  useEffect(() => {
    if (!isRunning || hasCrashed) return

    intervalRef.current = setInterval(() => {
      setFdCount(prev => {
        const next = prev + leakRate
        if (next >= FD_LIMIT) {
          setHasCrashed(true)
          setIsRunning(false)
          setLogs(p => [...p,
            { timestamp: ts(), text: `EMFILE: Too many open files (${FD_LIMIT}/${FD_LIMIT})`, type: 'error' },
            { timestamp: ts(), text: 'FATAL: Cannot accept new connections — FD limit exhausted', type: 'error' },
            { timestamp: ts(), text: 'FATAL: Health check failed — service marked unhealthy', type: 'error' },
            { timestamp: ts(), text: '☠ Process crashed: exit code 1 (resource exhaustion)', type: 'error' },
          ])
          return FD_LIMIT
        }

        const type = FD_TYPES[Math.floor(Math.random() * FD_TYPES.length)]
        const fd = next
        setFdList(p => [...p.slice(-20), { fd, type }])
        setLogs(p => {
          const msgs = [...p, {
            timestamp: ts(),
            text: `open(${type}) = fd ${fd}  [${next}/${FD_LIMIT} used, ${FD_LIMIT - next} remaining]`,
            type: next > FD_LIMIT * 0.9 ? 'warn' : 'info',
          }]
          if (next > FD_LIMIT * 0.75 && prev <= FD_LIMIT * 0.75) {
            msgs.push({ timestamp: ts(), text: `WARN: FD usage at 75% — potential leak detected`, type: 'warn' })
          }
          if (next > FD_LIMIT * 0.9 && prev <= FD_LIMIT * 0.9) {
            msgs.push({ timestamp: ts(), text: `CRITICAL: FD usage at 90% — crash imminent`, type: 'error' })
          }
          return msgs.length > 60 ? msgs.slice(-40) : msgs
        })
        return next
      })
    }, 300)

    return () => clearInterval(intervalRef.current)
  }, [isRunning, hasCrashed, leakRate])

  const percent = (fdCount / FD_LIMIT) * 100

  return (
    <LabContainer
      title="File Descriptor Leak"
      subtitle="Watch a process leak FDs until it hits ulimit and crashes"
      badge="Lab"
    >
      <SplitView
        ratio="40/60"
        left={
          <div className="space-y-5">
            <ScenarioBox title={SCENARIO.title} description={SCENARIO.description} icon={SCENARIO.icon} />

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Leak Rate</h4>
              <div className="space-y-2">
                <input type="range" min={1} max={10} value={leakRate}
                  onChange={e => setLeakRate(Number(e.target.value))} disabled={isRunning}
                  className="w-full accent-cyan-500" />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Slow (1/tick)</span>
                  <span className="font-bold text-cyan-400">{leakRate} FDs/tick</span>
                  <span>Fast (10/tick)</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={isRunning || hasCrashed ? resetSim : startSim}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  isRunning || hasCrashed ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400'
                }`}>
                {isRunning || hasCrashed ? '↺ Reset' : '▶ Start Service'}
              </button>
              {hasCrashed && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 ring-1 ring-red-500/30">
                  ☠ PROCESS CRASHED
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
                  transition={{ delay: 0.15, duration: 0.3 }} className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-4">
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
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">Process FD Usage</h3>
                <div className="font-mono text-sm">
                  <span className={hasCrashed ? 'text-red-400' : percent > 90 ? 'text-red-400' : percent > 75 ? 'text-amber-400' : 'text-cyan-400'}>
                    {fdCount}
                  </span>
                  <span className="text-slate-500"> / {FD_LIMIT}</span>
                </div>
              </div>

              <ProgressBar percent={percent} label="File Descriptors" detail={`${FD_LIMIT - fdCount} FDs remaining`} showPulse={percent > 90} />

              {/* FD table */}
              <div className="rounded-lg bg-[#0d1117] p-3 font-mono text-[10px] leading-relaxed">
                <div className="text-slate-600">$ ls -la /proc/24601/fd | tail -15</div>
                <div className="mt-1 space-y-px">
                  {(fdList.length > 0 ? fdList.slice(-12) : [
                    { fd: 0, type: 'stdin' }, { fd: 1, type: 'stdout' }, { fd: 2, type: 'stderr' },
                    { fd: 3, type: 'socket' }, { fd: 4, type: 'file' },
                  ]).map((item, i) => (
                    <div key={i} className={item.fd > FD_LIMIT * 0.9 ? 'text-red-400' : 'text-slate-400'}>
                      lr-x------ 1 appuser appuser 64 Mar 29 12:00 {item.fd} -&gt; {item.type === 'socket' ? 'socket:[' + (30000 + item.fd) + ']' : item.type === 'pipe' ? 'pipe:[' + (40000 + item.fd) + ']' : `/var/log/app/handler_${item.fd}.log`}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 text-xs">
                {['socket', 'file', 'pipe', 'eventfd'].map(t => (
                  <div key={t} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${t === 'socket' ? 'bg-cyan-400' : t === 'file' ? 'bg-amber-400' : t === 'pipe' ? 'bg-emerald-400' : 'bg-purple-400'}`} />
                    <span className="text-slate-500">{t}</span>
                  </div>
                ))}
              </div>
            </div>

            <OutputViewer logs={logs} title="strace -e trace=open,close -p 24601" />
          </div>
        }
      />
    </LabContainer>
  )
}
