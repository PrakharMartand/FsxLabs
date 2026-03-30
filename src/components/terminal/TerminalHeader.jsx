export default function TerminalHeader({ title = 'fsxlab@linux:~' }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.04] bg-white/[0.03] px-4 py-2.5">
      <div className="flex items-center gap-[6px]">
        <span className="h-[11px] w-[11px] rounded-full bg-[#ff5f57]" />
        <span className="h-[11px] w-[11px] rounded-full bg-[#febc2e]" />
        <span className="h-[11px] w-[11px] rounded-full bg-[#28c840]" />
      </div>
      <span className="flex-1 text-center font-mono text-[11px] text-slate-500">{title}</span>
      <div className="w-[50px]" />
    </div>
  )
}
