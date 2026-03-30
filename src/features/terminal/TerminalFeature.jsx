import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { TerminalContainer } from '../../components/terminal'
import { InfoPanel } from '../../components/ui'
import { SplitView, PageContainer } from '../../components/layout'
import { simulateCommand, getAvailableCommands } from '../../utils/CommandSimulator'

const suggestions = getAvailableCommands()

export default function TerminalFeature() {
  const [history, setHistory] = useState([])
  const [commandLog, setCommandLog] = useState([])
  const [activeExplanation, setActiveExplanation] = useState(null)
  const [activeCommand, setActiveCommand] = useState(null)
  const [activeCategory, setActiveCategory] = useState(null)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleCommand = useCallback((input) => {
    const result = simulateCommand(input)

    if (result.clear) {
      setHistory([])
      setActiveExplanation(null)
      setActiveCommand(null)
      setActiveCategory(null)
      return
    }

    setCommandLog(prev => [...prev, input])
    setIsAnimating(true)

    const entry = {
      command: input,
      output: result.output,
      error: result.error,
      animate: true,
      onAnimationComplete: () => setIsAnimating(false),
    }

    setHistory(prev => [...prev, entry])

    if (result.explanation) {
      setActiveExplanation(result.explanation)
      setActiveCommand(input)
      setActiveCategory(result.category)
    }
  }, [])

  return (
    <PageContainer>
      <div className="mb-6 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          <h1 className="text-2xl font-bold text-white">Interactive Terminal</h1>
          <p className="mt-1.5 text-[13px] text-slate-400">
            Explore file system commands with simulated outputs and SDET-focused explanations.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.3 }}
          className="flex flex-wrap gap-2"
        >
          {suggestions.map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleCommand(cmd)}
              disabled={isAnimating}
              className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-1.5 font-mono text-[11px] text-slate-400 transition-all duration-200 hover:-translate-y-px hover:border-cyan-500/30 hover:bg-cyan-500/[0.06] hover:text-cyan-400 disabled:pointer-events-none disabled:opacity-30"
            >
              $ {cmd}
            </button>
          ))}
        </motion.div>
      </div>

      <SplitView
        left={
          <TerminalContainer
            history={history}
            onCommand={handleCommand}
            isAnimating={isAnimating}
            commandHistory={commandLog}
          />
        }
        right={
          <InfoPanel
            command={activeCommand}
            explanation={activeExplanation}
            category={activeCategory}
          />
        }
      />
    </PageContainer>
  )
}
