import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LabContainer,
  ScenarioBox,
  StepList,
  OutputViewer,
  ProgressBar,
  ToggleSwitch,
} from '../../../components/labs'
import { CodeBlock } from '../../../components/ui'
import { SplitView } from '../../../components/layout'

const SCENARIO = {
  title: 'Production Outage — Disk Full',
  description:
    'A production server\'s /var/log partition fills to 100%. Log rotation is misconfigured, application logs grow unbounded. The app can no longer write logs, health checks fail, and the service is marked unhealthy by the load balancer.',
  icon: '🔥',
}

const STEPS = [
  'Application writes logs at ~50MB/min under load',
  'Disk usage crosses 85% — warning threshold',
  'Disk usage crosses 95% — critical threshold',
  'Disk reaches 100% — writes start failing',
  'Application log calls throw ENOSPC errors',
  'Health check endpoint fails (can\'t write status)',
  'Load balancer removes instance from pool',
  'Cascading failure: remaining instances overloaded',
]

const REPRODUCE_CODE = `# Reproduce in a test environment
# 1. Create a constrained volume
fallocate -l 200M /tmp/test-disk.img
mkfs.ext4 /tmp/test-disk.img
mkdir /tmp/testmount
mount -o loop /tmp/test-disk.img /tmp/testmount

# 2. Fill the disk
dd if=/dev/zero of=/tmp/testmount/fill.dat bs=1M count=190

# 3. Verify
df -h /tmp/testmount
# Expected: 95%+ usage

# 4. Test your app's behavior under disk pressure
./run-test-suite --log-dir=/tmp/testmount/logs`

const TEACHING = [
  {
    key: 'what',
    title: 'What is happening?',
    icon: '🔍',
    color: 'cyan',
    content:
      'The Linux kernel returns ENOSPC (Error: No Space Left On Device) when a process tries to write to a full filesystem. This affects any write() syscall — not just the application logs, but also temp files, PID files, and Unix sockets. Even if the app "handles" the error, downstream effects cascade.',
  },
  {
    key: 'why',
    title: 'Why it matters for production',
    icon: '⚡',
    color: 'amber',
    content:
      'Disk-full is the #1 silent production killer. Unlike CPU/memory, there is no OOM-killer for disk. Once full, recovery requires manual intervention: SSH into the box (if sshd can still write to /var/run), find and delete files, then restart services. Downtime is minutes to hours.',
  },
  {
    key: 'sdet',
    title: 'How SDET tests this',
    icon: '🧪',
    color: 'emerald',
    content:
      'Mount a size-constrained tmpfs or loop device, deploy the service, and simulate load. Assert: (1) the service degrades gracefully — returns 503 not 500, (2) alerts fire at 85% and 95%, (3) log rotation kicks in before 90%, (4) after freeing space, the service auto-recovers without restart.',
  },
]

function timestamp() {
  const d = new Date()
  return d.toLocaleTimeString('en-US', { hour12: false }) + '.' + String(d.getMilliseconds()).padStart(3, '0')
}

const NORMAL_MESSAGES = [
  'Writing application logs to /var/log/app/service.log',
  'POST /api/users 201 Created (12ms)',
  'GET /api/health 200 OK (2ms)',
  'INFO: Request processed successfully',
  'DEBUG: Cache hit ratio: 94.2%',
  'INFO: Connection pool: 12/50 active',
  'POST /api/orders 201 Created (34ms)',
  'GET /api/products 200 OK (8ms)',
  'INFO: Background job completed: cleanup_sessions',
  'DEBUG: Memory usage: 312MB / 1024MB',
]

const ERROR_MESSAGES = [
  'ERROR: write() failed: ENOSPC (No space left on device)',
  'FATAL: Cannot write to /var/log/app/service.log — disk full',
  'ERROR: Failed to rotate log file: No space left on device',
  'WARN: Health check write failed, marking unhealthy',
  'ERROR: Cannot create temp file for request body parsing',
  'FATAL: PID file write failed — daemon shutting down',
  'ERROR: ENOSPC — unable to flush buffered writes',
  'CRITICAL: Service degraded — responding 503 to all requests',
  'ERROR: Alert dispatch failed: cannot write to /tmp/alert.lock',
  'FATAL: Cascading failure — upstream connections timing out',
]

export default function DiskFullLab() {
  const [diskFull, setDiskFull] = useState(false)
  const [diskPercent, setDiskPercent] = useState(60)
  const [logs, setLogs] = useState([])
  const [activeStep, setActiveStep] = useState(-1)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef(null)
  const logIntervalRef = useRef(null)

  const getStepFromPercent = (pct) => {
    if (pct >= 100) return 7
    if (pct >= 99) return 6
    if (pct >= 97) return 5
    if (pct >= 95) return 4
    if (pct >= 90) return 3
    if (pct >= 85) return 2
    if (pct >= 75) return 1
    return 0
  }

  const startSimulation = useCallback(() => {
    if (isRunning) return
    setIsRunning(true)
    setDiskPercent(60)
    setLogs([{ timestamp: timestamp(), text: '▶ Simulation started — disk at 60%', type: 'success' }])
    setActiveStep(0)
  }, [isRunning])

  const resetSimulation = useCallback(() => {
    setIsRunning(false)
    setDiskFull(false)
    setDiskPercent(60)
    setLogs([])
    setActiveStep(-1)
    clearInterval(intervalRef.current)
    clearInterval(logIntervalRef.current)
  }, [])

  useEffect(() => {
    if (!isRunning) return

    intervalRef.current = setInterval(() => {
      setDiskPercent((prev) => {
        if (prev >= 100) {
          setDiskFull(true)
          return 100
        }
        const increment = diskFull ? 0 : prev > 90 ? 0.3 : prev > 80 ? 0.5 : 0.8
        const next = Math.min(100, prev + increment)
        setActiveStep(getStepFromPercent(next))

        if (next >= 95 && prev < 95) {
          setDiskFull(true)
        }
        return next
      })
    }, 200)

    return () => clearInterval(intervalRef.current)
  }, [isRunning, diskFull])

  useEffect(() => {
    if (!isRunning) return

    logIntervalRef.current = setInterval(() => {
      const pool = diskFull ? ERROR_MESSAGES : NORMAL_MESSAGES
      const msg = pool[Math.floor(Math.random() * pool.length)]
      const type = diskFull
        ? (msg.startsWith('FATAL') ? 'error' : msg.startsWith('ERROR') ? 'error' : msg.startsWith('CRITICAL') ? 'error' : 'warn')
        : (msg.startsWith('DEBUG') ? 'info' : 'info')

      setLogs((prev) => {
        const next = [...prev, { timestamp: timestamp(), text: msg, type }]
        return next.length > 80 ? next.slice(-60) : next
      })
    }, diskFull ? 600 : 1000)

    return () => clearInterval(logIntervalRef.current)
  }, [isRunning, diskFull])

  const toggleDiskFull = useCallback(() => {
    setDiskFull((prev) => {
      const next = !prev
      if (next) {
        setDiskPercent(100)
        setActiveStep(7)
        setLogs((l) => [...l, { timestamp: timestamp(), text: '⛔ DISK FULL — triggered manually', type: 'error' }])
      } else {
        setDiskPercent(60)
        setActiveStep(0)
        setLogs((l) => [...l, { timestamp: timestamp(), text: '✅ Disk freed — returning to normal', type: 'success' }])
      }
      return next
    })
    if (!isRunning) setIsRunning(true)
  }, [isRunning])

  const usedGB = ((diskPercent / 100) * 98).toFixed(1)
  const freeGB = (98 - usedGB).toFixed(1)

  return (
    <LabContainer
      title="Disk Full Simulation"
      subtitle="Observe how a production system fails when disk space is exhausted"
      badge="Lab"
    >
      <SplitView
        ratio="40/60"
        left={
          <div className="space-y-5">
            <ScenarioBox
              title={SCENARIO.title}
              description={SCENARIO.description}
              icon={SCENARIO.icon}
            />

            <StepList steps={STEPS} activeStep={activeStep} />

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Reproduce Script
              </h4>
              <CodeBlock language="bash">{REPRODUCE_CODE}</CodeBlock>
            </div>

            {/* Teaching blocks */}
            <div className="space-y-3">
              {TEACHING.map((block) => (
                <motion.div
                  key={block.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-base">{block.icon}</span>
                    <div>
                      <h4 className={`text-sm font-semibold ${
                        block.color === 'cyan' ? 'text-cyan-400' :
                        block.color === 'amber' ? 'text-amber-400' :
                        'text-emerald-400'
                      }`}>
                        {block.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{block.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        }
        right={
          <div className="space-y-5">
            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={isRunning ? resetSimulation : startSimulation}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  isRunning
                    ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    : 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/20 hover:bg-cyan-400'
                }`}
              >
                {isRunning ? '↺ Reset' : '▶ Start Simulation'}
              </button>
              <div className="flex-1">
                <ToggleSwitch
                  enabled={diskFull}
                  onToggle={toggleDiskFull}
                  label="Disk Full"
                  sublabel={diskFull ? 'ENOSPC active' : 'Normal operation'}
                />
              </div>
            </div>

            {/* Disk usage visualization */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 rounded-xl border border-slate-700/50 bg-slate-800/30 p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">
                  /dev/sda1 — /var/log
                </h3>
                <AnimatePresence mode="wait">
                  {diskFull ? (
                    <motion.span
                      key="full"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-bold text-red-400 ring-1 ring-red-500/30"
                    >
                      DISK FULL
                    </motion.span>
                  ) : isRunning ? (
                    <motion.span
                      key="filling"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-xs font-medium text-cyan-400 ring-1 ring-cyan-500/30"
                    >
                      Filling...
                    </motion.span>
                  ) : (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-xs text-slate-500"
                    >
                      Idle
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <ProgressBar
                percent={diskPercent}
                label="Disk Usage"
                detail={`${usedGB} GB used / ${freeGB} GB free of 98 GB`}
                showPulse={diskFull}
              />

              {/* Thresholds */}
              <div className="flex gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cyan-500" />
                  <span className="text-slate-500">&lt; 85% Normal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-slate-500">85-95% Warning</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-slate-500">&gt; 95% Critical</span>
                </div>
              </div>

              {/* df -h simulation */}
              <div className="rounded-lg bg-[#0d1117] p-3 font-mono text-[11px] leading-relaxed text-slate-400">
                <div className="text-slate-600">$ df -h /var/log</div>
                <div className="mt-1">
                  <span className="text-slate-500">Filesystem      Size  Used Avail Use% Mounted on</span>
                </div>
                <div>
                  <span className={diskPercent >= 95 ? 'text-red-400' : diskPercent >= 85 ? 'text-amber-400' : 'text-slate-300'}>
                    /dev/sda1        98G  {usedGB}G  {freeGB}G  {Math.round(diskPercent)}% /var/log
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Live logs */}
            <OutputViewer
              logs={logs}
              title={diskFull ? '/var/log/app/service.log — ERRORS' : '/var/log/app/service.log'}
            />
          </div>
        }
      />
    </LabContainer>
  )
}
