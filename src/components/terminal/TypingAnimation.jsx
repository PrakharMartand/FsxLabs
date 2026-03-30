import { useState, useEffect } from 'react'

export default function TypingAnimation({ text, speed = 8, onComplete }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setDone(false)

    if (!text) {
      setDone(true)
      onComplete?.()
      return
    }

    let i = 0
    const interval = setInterval(() => {
      const chunk = text.slice(i, i + speed)
      i += speed
      setDisplayed(prev => prev + chunk)

      if (i >= text.length) {
        clearInterval(interval)
        setDisplayed(text)
        setDone(true)
        onComplete?.()
      }
    }, 16)

    return () => clearInterval(interval)
  }, [text, speed, onComplete])

  return (
    <span>
      {displayed}
      {!done && <span className="animate-pulse text-cyan-400">▊</span>}
    </span>
  )
}
