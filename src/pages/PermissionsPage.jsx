import { lazy, Suspense } from 'react'

const PermissionsLab = lazy(() => import('../features/labs/permissions/PermissionsLab'))

export default function PermissionsPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[60vh] items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" /></div>}>
      <PermissionsLab />
    </Suspense>
  )
}
