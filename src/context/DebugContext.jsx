import { createContext, useContext, useState, useCallback } from 'react'

const DebugContext = createContext(null)

const FAILURE_MODES = {
  diskFull: { label: 'Disk Full (ENOSPC)', icon: '💾', active: false },
  permDenied: { label: 'Permission Denied (EACCES)', icon: '🔒', active: false },
  crash: { label: 'Process Crash (SIGKILL)', icon: '💥', active: false },
}

export function DebugProvider({ children }) {
  const [debugMode, setDebugMode] = useState(false)
  const [failures, setFailures] = useState(FAILURE_MODES)
  const [debugLogs, setDebugLogs] = useState([])

  const toggleDebug = useCallback(() => {
    setDebugMode(prev => {
      const next = !prev
      if (!next) {
        setFailures(FAILURE_MODES)
        setDebugLogs([])
      }
      return next
    })
  }, [])

  const toggleFailure = useCallback((key) => {
    setFailures(prev => {
      const updated = { ...prev, [key]: { ...prev[key], active: !prev[key].active } }
      const ts = new Date().toLocaleTimeString('en-US', { hour12: false })
      setDebugLogs(logs => [
        ...logs,
        {
          timestamp: ts,
          text: `${updated[key].active ? 'INJECTED' : 'CLEARED'}: ${updated[key].label}`,
          type: updated[key].active ? 'error' : 'success',
        },
      ].slice(-20))
      return updated
    })
  }, [])

  const isFailureActive = useCallback((key) => {
    return debugMode && failures[key]?.active
  }, [debugMode, failures])

  return (
    <DebugContext.Provider value={{
      debugMode, toggleDebug,
      failures, toggleFailure,
      isFailureActive,
      debugLogs,
    }}>
      {children}
    </DebugContext.Provider>
  )
}

export function useDebug() {
  const ctx = useContext(DebugContext)
  if (!ctx) throw new Error('useDebug must be used within DebugProvider')
  return ctx
}
