import { lazy, Suspense } from 'react'

const CrashRecoveryLab = lazy(() => import('../features/labs/crash-recovery/CrashRecoveryLab'))

export default function CrashRecoveryPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" /></div>}>
      <CrashRecoveryLab />
    </Suspense>
  )
}
