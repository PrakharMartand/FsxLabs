import { motion } from 'framer-motion'

export default function SidebarNav({ sections, activeSection, activeTopic, onSelect }) {
  return (
    <nav className="sticky top-20 space-y-1 overflow-y-auto pr-2" style={{ maxHeight: 'calc(100vh - 7rem)' }}>
      {sections.map((section) => (
        <div key={section.id} className="mb-5">
          <div className="mb-2 flex items-center gap-2 px-3">
            <span className="text-sm">{section.icon}</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
              {section.title}
            </span>
          </div>
          <ul className="space-y-0.5">
            {section.topics.map((topic) => {
              const isActive = activeSection === section.id && activeTopic === topic.id
              return (
                <li key={topic.id}>
                  <button
                    onClick={() => onSelect(section.id, topic.id)}
                    className={`relative w-full rounded-lg px-3 py-2 text-left text-[13px] transition-all duration-150 ${
                      isActive
                        ? 'bg-cyan-500/10 font-medium text-cyan-400'
                        : 'text-slate-400 hover:bg-white/[0.03] hover:text-slate-200'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="docs-sidebar-indicator"
                        className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-cyan-400"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="ml-2">{topic.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
