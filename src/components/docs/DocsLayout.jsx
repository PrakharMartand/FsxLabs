import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SidebarNav from './SidebarNav'
import ContentRenderer from './ContentRenderer'
import { PageContainer } from '../layout'

export default function DocsLayout({ sections }) {
  const [activeSection, setActiveSection] = useState(sections[0]?.id)
  const [activeTopic, setActiveTopic] = useState(sections[0]?.topics[0]?.id)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentTopic = useMemo(() => {
    const sec = sections.find(s => s.id === activeSection)
    return sec?.topics.find(t => t.id === activeTopic)
  }, [sections, activeSection, activeTopic])

  const currentSectionData = sections.find(s => s.id === activeSection)

  const handleSelect = (sectionId, topicId) => {
    setActiveSection(sectionId)
    setActiveTopic(topicId)
    setSidebarOpen(false)
  }

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Documentation</h1>
            <p className="mt-1.5 text-[13px] text-slate-400">
              Comprehensive reference for file systems, disk management, and SDET testing techniques.
            </p>
          </div>
          <button
            onClick={() => setSidebarOpen(p => !p)}
            className="flex h-9 items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 text-[12px] text-slate-400 transition-colors hover:bg-white/[0.04] lg:hidden"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
            Topics
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <SidebarNav
            sections={sections}
            activeSection={activeSection}
            activeTopic={activeTopic}
            onSelect={handleSelect}
          />
        </div>

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              />
              <motion.div
                initial={{ x: -260, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -260, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                className="fixed inset-y-0 left-0 z-50 w-64 border-r border-white/[0.06] bg-[#0f172a] p-4 pt-20 lg:hidden"
              >
                <SidebarNav
                  sections={sections}
                  activeSection={activeSection}
                  activeTopic={activeTopic}
                  onSelect={handleSelect}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Content */}
        <div className="min-w-0">
          {currentTopic && (
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-6 sm:p-8">
              <div className="mb-6 border-b border-white/[0.04] pb-5">
                <div className="flex items-center gap-2">
                  <span className="text-base">{currentSectionData?.icon}</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {currentSectionData?.title}
                  </span>
                </div>
                <h2 className="mt-2.5 text-xl font-bold text-white">{currentTopic.title}</h2>
              </div>

              <ContentRenderer
                section={activeSection}
                topic={activeTopic}
                content={currentTopic.content}
              />
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  )
}
