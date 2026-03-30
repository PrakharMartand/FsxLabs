import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import DebugPanel from '../ui/DebugPanel'

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0f172a] font-sans text-slate-200">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <DebugPanel />
    </div>
  )
}
