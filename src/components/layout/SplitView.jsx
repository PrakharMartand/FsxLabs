const presets = {
  default: 'lg:grid-cols-[1fr_380px]',
  '40/60': 'lg:grid-cols-[2fr_3fr]',
  '50/50': 'lg:grid-cols-2',
  '60/40': 'lg:grid-cols-[3fr_2fr]',
}

export default function SplitView({ left, right, ratio = 'default', className = '' }) {
  return (
    <div className={`grid grid-cols-1 gap-6 ${presets[ratio] || presets.default} ${className}`}>
      <div className="min-w-0">{left}</div>
      <div className="min-w-0">{right}</div>
    </div>
  )
}
