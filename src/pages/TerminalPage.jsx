import { lazy, Suspense } from 'react'

const TerminalFeature = lazy(() => import('../features/terminal/TerminalFeature'))

function LoadingFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-400" />
        <p className="text-sm text-slate-500">Loading terminal...</p>
      </div>
    </div>
  )
}

export default function TerminalPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <TerminalFeature />
    </Suspense>
  )
}
