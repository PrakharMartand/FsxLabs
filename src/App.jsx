import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DebugProvider } from './context/DebugContext'
import { AppLayout } from './components/layout'
import HomePage from './pages/HomePage'
import TerminalPage from './pages/TerminalPage'
import DiskFullPage from './pages/DiskFullPage'
import ConcurrentWritesPage from './pages/ConcurrentWritesPage'
import CrashRecoveryPage from './pages/CrashRecoveryPage'
import PermissionsPage from './pages/PermissionsPage'
import FdLeakPage from './pages/FdLeakPage'
import DocsPage from './pages/DocsPage'

export default function App() {
  return (
    <DebugProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/terminal" element={<TerminalPage />} />
            <Route path="/labs/disk-full" element={<DiskFullPage />} />
            <Route path="/labs/concurrent-writes" element={<ConcurrentWritesPage />} />
            <Route path="/labs/crash-recovery" element={<CrashRecoveryPage />} />
            <Route path="/labs/permissions" element={<PermissionsPage />} />
            <Route path="/labs/fd-leak" element={<FdLeakPage />} />
            <Route path="/docs" element={<DocsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DebugProvider>
  )
}
