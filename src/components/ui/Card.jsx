export default function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 ${className}`}>
      {children}
    </div>
  )
}
