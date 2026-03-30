import { lazy, Suspense } from 'react'

const FdLeakLab = lazy(() => import('../features/labs/fd-leak/FdLeakLab'))

export default function FdLeakPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" /></div>}>
      <FdLeakLab />
    </Suspense>
  )
}
