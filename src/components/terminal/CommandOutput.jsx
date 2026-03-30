import { memo } from 'react'
import TypingAnimation from './TypingAnimation'

const CommandOutput = memo(function CommandOutput({ output, animate = false, onComplete }) {
  if (animate) {
    return (
      <div className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-300">
        <TypingAnimation text={output} onComplete={onComplete} />
      </div>
    )
  }

  return (
    <div className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-slate-300">
      {output}
    </div>
  )
})

export default CommandOutput
