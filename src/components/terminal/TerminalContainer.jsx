import TerminalHeader from './TerminalHeader'
import TerminalBody from './TerminalBody'

export default function TerminalContainer({ history, onCommand, isAnimating, commandHistory }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-white/[0.06] bg-[#0d1117] shadow-2xl shadow-black/40">
      <TerminalHeader />
      <TerminalBody
        history={history}
        onCommand={onCommand}
        isAnimating={isAnimating}
        commandHistory={commandHistory}
      />
    </div>
  )
}
