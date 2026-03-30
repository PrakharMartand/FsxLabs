export default function SectionContainer({ title, subtitle, children, className = '' }) {
  return (
    <section className={`space-y-4 ${className}`}>
      {(title || subtitle) && (
        <div>
          {title && <h2 className="text-lg font-bold text-white">{title}</h2>}
          {subtitle && <p className="mt-1 text-[13px] text-slate-400">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  )
}
