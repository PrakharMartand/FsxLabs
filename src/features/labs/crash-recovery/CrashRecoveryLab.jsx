import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LabContainer, ScenarioBox, StepList } from '../../../components/labs'
import { CodeBlock } from '../../../components/ui'
import { SplitView } from '../../../components/layout'

const SCENARIO = {
  title: 'Filesystem Crash Recovery',
  description:
    'A sudden power loss mid-write leaves the filesystem in an inconsistent state. Journal replay and fsck must recover data integrity before the system can safely remount.',
  icon: '💥',
}

const STEPS = [
  'Application issues write() to update user_data.db',
  'Kernel buffers write in page cache',
  'CRASH — power loss before flush to disk',
  'System reboots, mounts root as read-only',
  'Journal replay recovers committed transactions',
  'fsck scans for orphaned inodes and bad blocks',
  'Filesystem remounted read-write',
  'Application detects partial write and recovers',
]

const REPRODUCE_CODE = `# Simulate crash with abrupt kill during writes
dd if=/dev/urandom of=/tmp/testfile bs=4K count=10000 &
PID=$!
sleep 0.5
kill -9 $PID

# Check file integrity
ls -la /tmp/testfile
md5sum /tmp/testfile
# File will be truncated/partial

# Run filesystem check
sudo fsck -n /dev/sda1
# Inspect journal replay
sudo journalctl -k | grep EXT4`

const BEFORE_STATE = {
  superblock: { status: 'clean', mounts: 142, lastCheck: '2024-03-15' },
  journal: { transactions: 48, pending: 3, status: 'active' },
  inodes: { total: 6553600, used: 487231, orphaned: 0 },
  files: [
    { name: 'user_data.db', size: '2.4 MB', status: 'ok', inode: 262144 },
    { name: 'config.yaml', size: '1.2 KB', status: 'ok', inode: 262145 },
    { name: 'session.lock', size: '0 B', status: 'ok', inode: 262146 },
    { name: 'cache/index.bin', size: '512 KB', status: 'ok', inode: 262200 },
    { name: 'tmp/upload_a3f.part', size: '890 KB', status: 'ok', inode: 262300 },
  ],
}

const AFTER_STATE = {
  superblock: { status: 'ERRORS', mounts: 143, lastCheck: '2024-03-15' },
  journal: { transactions: 48, pending: 0, status: 'replayed (3 recovered)' },
  inodes: { total: 6553600, used: 487229, orphaned: 2 },
  files: [
    { name: 'user_data.db', size: '1.8 MB', status: 'TRUNCATED', inode: 262144 },
    { name: 'config.yaml', size: '1.2 KB', status: 'ok', inode: 262145 },
    { name: 'session.lock', size: '0 B', status: 'STALE', inode: 262146 },
    { name: 'cache/index.bin', size: '512 KB', status: 'ok', inode: 262200 },
    { name: 'tmp/upload_a3f.part', size: '0 B', status: 'LOST', inode: 262300 },
  ],
}

const TEACHING = [
  { key: 'what', title: 'What is happening?', icon: '🔍', color: 'cyan',
    content: 'ext4 uses a write-ahead journal (JBD2). Before modifying metadata, it writes the intent to the journal. On crash, the journal is replayed to restore consistency. But file DATA may not be journaled (default: data=ordered), so content can be lost or truncated.' },
  { key: 'why', title: 'Why it matters', icon: '⚡', color: 'amber',
    content: 'A truncated database file means data loss. Stale lock files prevent services from starting. Lost temp files break upload resumes. The filesystem itself remains structurally sound (thanks to journaling), but application-level data is inconsistent.' },
  { key: 'sdet', title: 'How SDET tests this', icon: '🧪', color: 'emerald',
    content: 'Use dm-flakey or a VM snapshot to simulate crash mid-write. Assert: (1) fsck reports clean after journal replay, (2) application detects partial writes via checksums, (3) recovery procedure restores service within SLA, (4) no silent data corruption.' },
]

function FileTable({ files, crashed }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-700/50">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-slate-700/50 bg-slate-800/60">
            <th className="px-3 py-2 text-left font-medium text-slate-400">File</th>
            <th className="px-3 py-2 text-left font-medium text-slate-400">Size</th>
            <th className="px-3 py-2 text-left font-medium text-slate-400">Status</th>
            <th className="px-3 py-2 text-left font-medium text-slate-400">Inode</th>
          </tr>
        </thead>
        <tbody>
          {files.map((f, i) => (
            <motion.tr
              key={f.name}
              initial={crashed ? { backgroundColor: 'rgba(239,68,68,0.1)' } : {}}
              animate={crashed && f.status !== 'ok' ? { backgroundColor: ['rgba(239,68,68,0.15)', 'rgba(239,68,68,0.05)', 'rgba(239,68,68,0.15)'] } : { backgroundColor: 'transparent' }}
              transition={crashed && f.status !== 'ok' ? { duration: 2, repeat: Infinity } : {}}
              className="border-b border-slate-800/50"
            >
              <td className="px-3 py-2 font-mono text-slate-300">{f.name}</td>
              <td className="px-3 py-2 font-mono text-slate-400">{f.size}</td>
              <td className="px-3 py-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  f.status === 'ok' ? 'bg-emerald-500/15 text-emerald-400' :
                  f.status === 'TRUNCATED' ? 'bg-red-500/15 text-red-400' :
                  f.status === 'STALE' ? 'bg-amber-500/15 text-amber-400' :
                  'bg-red-500/15 text-red-400'
                }`}>
                  {f.status}
                </span>
              </td>
              <td className="px-3 py-2 font-mono text-slate-500">{f.inode}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MetaCard({ label, value, warning }) {
  return (
    <div className={`rounded-lg border p-3 ${warning ? 'border-red-500/30 bg-red-500/5' : 'border-slate-700/50 bg-slate-800/30'}`}>
      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-1 font-mono text-sm font-bold ${warning ? 'text-red-400' : 'text-slate-200'}`}>{value}</div>
    </div>
  )
}

export default function CrashRecoveryLab() {
  const [hasCrashed, setHasCrashed] = useState(false)
  const [activeStep, setActiveStep] = useState(-1)
  const [recovering, setRecovering] = useState(false)

  const simulateCrash = useCallback(() => {
    setHasCrashed(false)
    setActiveStep(0)
    let step = 0
    const iv = setInterval(() => {
      step++
      setActiveStep(step)
      if (step === 2) {
        setHasCrashed(true)
      }
      if (step >= 7) {
        clearInterval(iv)
        setRecovering(false)
      }
      if (step === 4) setRecovering(true)
    }, 800)
  }, [])

  const resetSim = useCallback(() => {
    setHasCrashed(false)
    setActiveStep(-1)
    setRecovering(false)
  }, [])

  const state = hasCrashed ? AFTER_STATE : BEFORE_STATE

  return (
    <LabContainer
      title="Crash Recovery"
      subtitle="Simulate a power loss and observe filesystem journal replay"
      badge="Lab"
    >
      <SplitView
        ratio="40/60"
        left={
          <div className="space-y-5">
            <ScenarioBox title={SCENARIO.title} description={SCENARIO.description} icon={SCENARIO.icon} />
            <StepList steps={STEPS} activeStep={activeStep} />

            <div className="flex gap-3">
              <button onClick={activeStep >= 0 ? resetSim : simulateCrash}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                  activeStep >= 0 ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-red-500 text-white shadow-lg shadow-red-500/20 hover:bg-red-400'
                }`}>
                {activeStep >= 0 ? '↺ Reset' : '💥 Simulate Crash'}
              </button>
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
            <AnimatePresence mode="wait">
              <motion.div key={hasCrashed ? 'after' : 'before'}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                className="rounded-xl border border-slate-700/50 bg-slate-800/30 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">
                    {hasCrashed ? 'After Crash' : 'Before Crash'} — Filesystem State
                  </h3>
                  {hasCrashed && (
                    <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-400 ring-1 ring-red-500/30">
                      INCONSISTENT
                    </span>
                  )}
                  {recovering && (
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-400 ring-1 ring-amber-500/30 animate-pulse">
                      RECOVERING...
                    </span>
                  )}
                </div>

                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <MetaCard label="Superblock" value={state.superblock.status} warning={state.superblock.status === 'ERRORS'} />
                  <MetaCard label="Journal" value={state.journal.status} warning={state.journal.status.includes('replayed')} />
                  <MetaCard label="Orphaned Inodes" value={state.inodes.orphaned} warning={state.inodes.orphaned > 0} />
                  <MetaCard label="Pending TXN" value={state.journal.pending} warning={false} />
                </div>

                <FileTable files={state.files} crashed={hasCrashed} />
              </motion.div>
            </AnimatePresence>

            {/* fsck output */}
            {hasCrashed && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-slate-700/50 bg-[#0d1117] p-4 font-mono text-xs leading-relaxed">
                <div className="text-slate-600">$ sudo fsck -n /dev/sda1</div>
                <div className="mt-2 space-y-0.5">
                  <div className="text-amber-400">fsck 1.46.5 (30-Dec-2023)</div>
                  <div className="text-slate-400">/dev/sda1: recovering journal</div>
                  <div className="text-cyan-400">Journal recovered: 3 transactions replayed</div>
                  <div className="text-amber-400">Inode 262300 (tmp/upload_a3f.part): orphaned, clearing</div>
                  <div className="text-amber-400">Inode 262146 (session.lock): stale lock, size=0</div>
                  <div className="text-slate-400">/dev/sda1: 487229/6553600 files (0.2% non-contiguous), 2841024/13107200 blocks</div>
                  <div className={`mt-1 font-bold ${activeStep >= 6 ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {activeStep >= 6 ? '✓ Filesystem clean after journal replay' : '⚠ Filesystem has recoverable errors'}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        }
      />
    </LabContainer>
  )
}
