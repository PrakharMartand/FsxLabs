import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

const navItems = [
  { label: 'Terminal', path: '/terminal', icon: '▸_' },
  {
    label: 'Labs',
    path: '/labs',
    icon: '🧪',
    children: [
      { label: 'Disk Full', path: '/labs/disk-full', icon: '🔥' },
      { label: 'Concurrent Writes', path: '/labs/concurrent-writes', icon: '⚡' },
      { label: 'Crash Recovery', path: '/labs/crash-recovery', icon: '💥' },
      { label: 'Permissions', path: '/labs/permissions', icon: '🔒' },
      { label: 'FD Leak', path: '/labs/fd-leak', icon: '🔓' },
    ],
  },
  { label: 'Docs', path: '/docs', icon: '📚' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const [openDropdown, setOpenDropdown] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const isPathActive = (path) => pathname === path || pathname.startsWith(path + '/')

  return (
    <nav className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#0f172a]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-400 ring-1 ring-cyan-500/20">
            FS
          </span>
          <span className="font-sans">
            FSx<span className="text-cyan-400">Lab</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-0.5 md:flex">
          {navItems.map((item) => {
            const active = isPathActive(item.path)
            const hasChildren = item.children?.length > 0

            if (hasChildren) {
              return (
                <div
                  key={item.path}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.path)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    className="relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150"
                    aria-expanded={openDropdown === item.path}
                  >
                    <span className={active ? 'text-cyan-400' : 'text-slate-400 hover:text-slate-200'}>
                      <span className="mr-1 text-xs">{item.icon}</span>
                      {item.label}
                      <svg className="ml-1 inline-block h-3 w-3 opacity-50" viewBox="0 0 12 12" fill="none">
                        <path d="M3 5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    {active && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded-full bg-cyan-400"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>

                  <AnimatePresence>
                    {openDropdown === item.path && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
                        className="absolute left-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-white/[0.06] bg-slate-800/95 py-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl"
                      >
                        {item.children.map((child) => (
                          <Link
                            key={child.path}
                            to={child.path}
                            onClick={() => setOpenDropdown(null)}
                            className={`flex items-center gap-3 px-4 py-2.5 text-[13px] transition-colors duration-150 ${
                              pathname === child.path
                                ? 'bg-cyan-500/10 text-cyan-400'
                                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                            }`}
                          >
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.04] text-xs">
                              {child.icon}
                            </span>
                            {child.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                className="relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-150"
              >
                <span className={active ? 'text-cyan-400' : 'text-slate-400 hover:text-slate-200'}>
                  <span className="mr-1 text-xs">{item.icon}</span>
                  {item.label}
                </span>
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded-full bg-cyan-400"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(prev => !prev)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white md:hidden"
          aria-label="Toggle menu"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden border-t border-white/[0.04] md:hidden"
          >
            <div className="space-y-1 px-4 py-3">
              {navItems.map((item) => {
                if (item.children) {
                  return (
                    <div key={item.path} className="space-y-1">
                      <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.icon} {item.label}
                      </div>
                      {item.children.map((child) => (
                        <Link
                          key={child.path}
                          to={child.path}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                            pathname === child.path
                              ? 'bg-cyan-500/10 text-cyan-400'
                              : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                          }`}
                        >
                          <span className="text-xs">{child.icon}</span>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )
                }
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isPathActive(item.path)
                        ? 'bg-cyan-500/10 text-cyan-400'
                        : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs">{item.icon}</span>
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
