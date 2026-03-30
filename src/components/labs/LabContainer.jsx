import { motion } from 'framer-motion'
import { PageContainer } from '../layout'

export default function LabContainer({ title, subtitle, badge, children }) {
  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="mb-8"
      >
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {badge && (
            <span className="rounded-full bg-red-500/10 px-2.5 py-0.5 text-[11px] font-bold text-red-400 ring-1 ring-red-500/20">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1.5 text-[13px] text-slate-400">{subtitle}</p>
        )}
      </motion.div>
      {children}
    </PageContainer>
  )
}
