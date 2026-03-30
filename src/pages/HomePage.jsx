import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageContainer } from '../components/layout'

const LABS = [
  { path: '/labs/disk-full', label: 'Disk Full', icon: '🔥', desc: 'ENOSPC simulation', color: 'red' },
  { path: '/labs/concurrent-writes', label: 'Concurrent Writes', icon: '⚡', desc: 'Data corruption visual', color: 'amber' },
  { path: '/labs/crash-recovery', label: 'Crash Recovery', icon: '💥', desc: 'Journal replay & fsck', color: 'purple' },
  { path: '/labs/permissions', label: 'Permissions', icon: '🔒', desc: 'chmod & access control', color: 'emerald' },
  { path: '/labs/fd-leak', label: 'FD Leak', icon: '🔓', desc: 'Descriptor exhaustion', color: 'cyan' },
]

const colorMap = {
  red: 'border-red-500/20 hover:border-red-500/40 hover:bg-red-500/[0.06]',
  amber: 'border-amber-500/20 hover:border-amber-500/40 hover:bg-amber-500/[0.06]',
  purple: 'border-purple-500/20 hover:border-purple-500/40 hover:bg-purple-500/[0.06]',
  emerald: 'border-emerald-500/20 hover:border-emerald-500/40 hover:bg-emerald-500/[0.06]',
  cyan: 'border-cyan-500/20 hover:border-cyan-500/40 hover:bg-cyan-500/[0.06]',
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } },
}

export default function HomePage() {
  return (
    <PageContainer className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center py-16">
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="w-full max-w-3xl text-center"
      >
        {/* Logo mark */}
        <motion.div variants={fadeUp} className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-cyan-500/10 ring-1 ring-cyan-500/20">
          <span className="font-mono text-3xl font-bold text-cyan-400">FS</span>
        </motion.div>

        {/* Title */}
        <motion.h1 variants={fadeUp} className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          FSx<span className="text-cyan-400">Lab</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p variants={fadeUp} className="mx-auto mt-4 max-w-md text-base leading-relaxed text-slate-400">
          Interactive educational lab for learning
          <span className="font-medium text-slate-200"> File Systems & Disk Management </span>
          from an SDET perspective.
        </motion.p>

        {/* Primary CTAs */}
        <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/terminal"
            className="group inline-flex items-center gap-2.5 rounded-xl bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/30"
          >
            <span className="font-mono text-sm transition-transform duration-200 group-hover:translate-x-0.5">▸_</span>
            Open Terminal
          </Link>
          <Link
            to="/docs"
            className="inline-flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-6 py-3 text-sm font-semibold text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.12] hover:bg-white/[0.06]"
          >
            <span className="text-sm">📚</span>
            Documentation
          </Link>
        </motion.div>

        {/* Labs grid */}
        <motion.div variants={fadeUp} className="mt-14">
          <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">
            Interactive Labs
          </h2>
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {LABS.map((lab) => (
              <motion.div key={lab.path} variants={fadeUp}>
                <Link
                  to={lab.path}
                  className={`flex items-center gap-3.5 rounded-xl border bg-transparent p-4 transition-all duration-200 hover:-translate-y-0.5 ${colorMap[lab.color]}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-lg">
                    {lab.icon}
                  </span>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-slate-200">{lab.label}</div>
                    <div className="text-xs text-slate-500">{lab.desc}</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={fadeUp} className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Commands', value: '6+' },
            { label: 'Labs', value: '5' },
            { label: 'Doc Topics', value: '12' },
            { label: 'Backend', value: 'None' },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5"
            >
              <div className="text-lg font-bold text-white">{value}</div>
              <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </PageContainer>
  )
}
