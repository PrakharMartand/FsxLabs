import { useMemo } from 'react'
import { motion } from 'framer-motion'

function parseBlock(text) {
  const lines = text.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim()
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++
      elements.push({ type: 'code', lang, content: codeLines.join('\n') })
      continue
    }

    if (line.startsWith('|') && lines[i + 1]?.match(/^\|[\s-|]+$/)) {
      const headerCells = line.split('|').filter(Boolean).map(c => c.trim())
      i += 2
      const rows = []
      while (i < lines.length && lines[i].startsWith('|')) {
        rows.push(lines[i].split('|').filter(Boolean).map(c => c.trim()))
        i++
      }
      elements.push({ type: 'table', headers: headerCells, rows })
      continue
    }

    if (line.trim() === '') {
      i++
      continue
    }

    elements.push({ type: 'paragraph', content: line })
    i++
  }

  return elements
}

function InlineFormat({ text }) {
  const parts = []
  const regex = /(\*\*(.+?)\*\*)|(`(.+?)`)/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={lastIndex}>{text.slice(lastIndex, match.index)}</span>)
    }
    if (match[1]) {
      parts.push(<strong key={match.index} className="font-semibold text-slate-100">{match[2]}</strong>)
    } else if (match[3]) {
      parts.push(
        <code key={match.index} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-cyan-400">
          {match[4]}
        </code>
      )
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    parts.push(<span key={lastIndex}>{text.slice(lastIndex)}</span>)
  }

  return <>{parts}</>
}

export default function ContentRenderer({ section, topic, content }) {
  const blocks = useMemo(() => parseBlock(content), [content])

  return (
    <motion.article
      key={`${section}-${topic}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="space-y-5"
    >
      {blocks.map((block, i) => {
        if (block.type === 'code') {
          return (
            <div key={i} className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#0d1117]">
              <div className="flex items-center border-b border-white/[0.04] px-4 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">{block.lang || 'text'}</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-300">
                {block.content}
              </pre>
            </div>
          )
        }

        if (block.type === 'table') {
          return (
            <div key={i} className="overflow-x-auto rounded-xl border border-white/[0.06]">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                    {block.headers.map((h, hi) => (
                      <th key={hi} className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr key={ri} className="border-b border-white/[0.03]">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-4 py-2.5 text-slate-400">
                          <InlineFormat text={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }

        if (block.type === 'paragraph') {
          const isListItem = block.content.startsWith('- ')
          if (isListItem) {
            return (
              <div key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-slate-400">
                <span className="mt-[3px] text-cyan-500/60">•</span>
                <span><InlineFormat text={block.content.slice(2)} /></span>
              </div>
            )
          }
          return (
            <p key={i} className="text-[13px] leading-[1.8] text-slate-400">
              <InlineFormat text={block.content} />
            </p>
          )
        }

        return null
      })}
    </motion.article>
  )
}
