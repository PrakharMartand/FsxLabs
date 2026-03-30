import { motion } from 'framer-motion'

export default function PageContainer({ children, className = '' }) {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={`mx-auto w-full max-w-7xl px-5 py-8 lg:px-8 ${className}`}
    >
      {children}
    </motion.main>
  )
}
