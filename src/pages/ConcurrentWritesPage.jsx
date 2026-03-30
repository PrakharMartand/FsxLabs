import { lazy, Suspense } from 'react'

const ConcurrentWritesLab = lazy(() => import('../features/labs/concurrent-writes/ConcurrentWritesLab'))

export default function ConcurrentWritesPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" /></div>}>
      <ConcurrentWritesLab />
    </Suspense>
  )
}
