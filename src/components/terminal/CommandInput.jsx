import { useState, useRef, useEffect } from 'react'

export default function CommandInput({ onSubmit, disabled = false, commandHistory = [] }) {
  const [value, setValue] = useState('')
  const [historyIndex, setHistoryIndex] = useState(-1)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [disabled])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && value.trim()) {
      onSubmit(value.trim())
      setValue('')
      setHistoryIndex(-1)
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const cmds = commandHistory.filter(Boolean)
      if (cmds.length === 0) return
      const next = historyIndex + 1
      if (next < cmds.length) {
        setHistoryIndex(next)
        setValue(cmds[cmds.length - 1 - next])
      }
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex <= 0) {
        setHistoryIndex(-1)
        setValue('')
      } else {
        const cmds = commandHistory.filter(Boolean)
        const next = historyIndex - 1
        setHistoryIndex(next)
        setValue(cmds[cmds.length - 1 - next])
      }
    }
  }

  return (
    <div className="flex items-center gap-2 font-mono text-[13px]">
      <span className="shrink-0 select-none">
        <span className="text-emerald-400">fsxlab@linux</span>
        <span className="text-slate-600">:</span>
        <span className="text-blue-400">~</span>
        <span className="text-slate-600">$ </span>
      </span>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Type a command..."
        spellCheck={false}
        autoComplete="off"
        className="flex-1 bg-transparent caret-cyan-400 text-slate-200 outline-none placeholder:text-slate-600 disabled:opacity-40"
      />
      {!disabled && (
        <span className="animate-pulse text-cyan-400">▊</span>
      )}
    </div>
  )
}
