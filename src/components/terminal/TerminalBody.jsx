import { useRef, useEffect } from 'react'
import CommandHistory from './CommandHistory'
import CommandInput from './CommandInput'

export default function TerminalBody({ history, onCommand, isAnimating, commandHistory }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [history])

  return (
    <div
      ref={scrollRef}
      className="flex min-h-[420px] max-h-[calc(100vh-260px)] flex-1 flex-col gap-4 overflow-y-auto p-4"
    >
      {history.length === 0 && (
        <div className="space-y-1.5 font-mono text-[13px] text-slate-500">
          <p>Welcome to <span className="font-semibold text-cyan-400">FSxLab</span> interactive terminal.</p>
          <p>Type a command below or click a suggestion above.</p>
          <p className="text-slate-600">Supported: df -h, du -sh *, df -i, strace -e trace=file ls, mount | grep ext4, free -h</p>
        </div>
      )}

      <CommandHistory history={history} />

      <div className="mt-auto">
        <CommandInput
          onSubmit={onCommand}
          disabled={isAnimating}
          commandHistory={commandHistory}
        />
      </div>
    </div>
  )
}
