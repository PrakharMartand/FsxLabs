import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { LabContainer, ScenarioBox, OutputViewer } from '../../../components/labs'
import { CodeBlock } from '../../../components/ui'
import { SplitView } from '../../../components/layout'

const USERS = [
  { name: 'root', uid: 0, group: 'root', icon: '👑' },
  { name: 'appuser', uid: 1000, group: 'appuser', icon: '🧑' },
  { name: 'www-data', uid: 33, group: 'www-data', icon: '🌐' },
  { name: 'nobody', uid: 65534, group: 'nogroup', icon: '👤' },
]

const INITIAL_FILES = [
  { name: '/etc/shadow', owner: 'root', group: 'shadow', mode: 0o640, display: '-rw-r-----' },
  { name: '/var/log/app.log', owner: 'appuser', group: 'appuser', mode: 0o644, display: '-rw-r--r--' },
  { name: '/var/www/index.html', owner: 'www-data', group: 'www-data', mode: 0o755, display: '-rwxr-xr-x' },
  { name: '/tmp/test.txt', owner: 'appuser', group: 'appuser', mode: 0o666, display: '-rw-rw-rw-' },
  { name: '/usr/bin/passwd', owner: 'root', group: 'root', mode: 0o4755, display: '-rwsr-xr-x' },
  { name: '/home/appuser/.ssh/id_rsa', owner: 'appuser', group: 'appuser', mode: 0o600, display: '-rw-------' },
]

const REPRODUCE_CODE = `# Test permission boundaries
su - appuser
cat /etc/shadow          # Should fail: Permission denied
ls -la /etc/shadow       # Check permissions
echo "test" >> /var/log/app.log  # Owner can write

# chmod simulation
chmod 777 /etc/shadow    # DANGEROUS — never do this in prod
chmod 600 /home/appuser/.ssh/id_rsa  # Correct SSH key perms

# Test SUID behavior
ls -la /usr/bin/passwd   # Note the 's' in owner execute
stat -c '%a %U:%G %n' /usr/bin/passwd`

const TEACHING = [
  { key: 'what', title: 'What is happening?', icon: '🔍', color: 'cyan',
    content: 'Unix permissions use a 3x3 matrix: Owner, Group, Others × Read, Write, Execute. The kernel checks effective UID/GID against file ownership on every open()/read()/write()/exec() syscall. SUID bit (4xxx) allows executing as the file owner.' },
  { key: 'why', title: 'Why it matters', icon: '⚡', color: 'amber',
    content: 'Misconfigured permissions are a top security vulnerability. World-readable secrets (/etc/shadow at 644), world-writable configs, or missing SUID where needed — all cause either security breaches or broken functionality.' },
  { key: 'sdet', title: 'How SDET tests this', icon: '🧪', color: 'emerald',
    content: 'Run test suites as different users (root, service account, nobody). Assert: (1) sensitive files are not world-readable, (2) service runs with least privilege, (3) SUID binaries are audited, (4) write permissions match deployment spec.' },
]

function modeToString(mode) {
  const octal = mode.toString(8).padStart(4, '0')
  const suid = (mode & 0o4000) ? true : false
  const perms = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx']
  const u = perms[(mode >> 6) & 7]
  const g = perms[(mode >> 3) & 7]
  const o = perms[mode & 7]
  let uStr = u.split('')
  if (suid) uStr[2] = uStr[2] === 'x' ? 's' : 'S'
  return '-' + uStr.join('') + g + o
}

function checkAccess(user, file, action) {
  if (user.name === 'root') return true
  const isOwner = user.name === file.owner
  const isGroup = user.group === file.group

  let bits
  if (isOwner) bits = (file.mode >> 6) & 7
  else if (isGroup) bits = (file.mode >> 3) & 7
  else bits = file.mode & 7

  if (action === 'read') return (bits & 4) !== 0
  if (action === 'write') return (bits & 2) !== 0
  if (action === 'execute') return (bits & 1) !== 0
  return false
}

export default function PermissionsLab() {
  const [activeUser, setActiveUser] = useState(USERS[1])
  const [files, setFiles] = useState(INITIAL_FILES)
  const [logs, setLogs] = useState([])
  const [chmodTarget, setChmodTarget] = useState(0)
  const [chmodValue, setChmodValue] = useState('644')

  const ts = () => new Date().toLocaleTimeString('en-US', { hour12: false })

  const tryAccess = useCallback((file, action) => {
    const allowed = checkAccess(activeUser, file, action)
    setLogs(prev => [...prev, {
      timestamp: ts(),
      text: `${activeUser.name}$ ${action === 'read' ? 'cat' : action === 'write' ? 'echo "data" >>' : './'} ${file.name} → ${allowed ? 'OK' : 'Permission denied'}`,
      type: allowed ? 'success' : 'error',
    }].slice(-30))
  }, [activeUser])

  const applyChmod = useCallback(() => {
    const octal = parseInt(chmodValue, 8)
    if (isNaN(octal) || octal > 0o7777) {
      setLogs(prev => [...prev, { timestamp: ts(), text: `chmod: invalid mode '${chmodValue}'`, type: 'error' }])
      return
    }
    setFiles(prev => prev.map((f, i) => i === chmodTarget ? { ...f, mode: octal, display: modeToString(octal) } : f))
    setLogs(prev => [...prev, {
      timestamp: ts(),
      text: `${activeUser.name}$ chmod ${chmodValue} ${files[chmodTarget].name} → ${activeUser.name === 'root' || activeUser.name === files[chmodTarget].owner ? 'OK' : 'Operation not permitted'}`,
      type: activeUser.name === 'root' || activeUser.name === files[chmodTarget].owner ? 'success' : 'error',
    }].slice(-30))
  }, [chmodValue, chmodTarget, activeUser, files])

  return (
    <LabContainer
      title="Permission Testing"
      subtitle="Simulate chmod and test file access as different Unix users"
      badge="Lab"
    >
      <SplitView
        ratio="40/60"
        left={
          <div className="space-y-5">
            <ScenarioBox
              title="File Permission Boundaries"
              description="Test which users can read, write, and execute files based on Unix permission bits. Switch users and observe access control in action."
              icon="🔒"
            />

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active User</h4>
              <div className="grid grid-cols-2 gap-2">
                {USERS.map(u => (
                  <button key={u.name} onClick={() => setActiveUser(u)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                      activeUser.name === u.name ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400' : 'border-slate-700/50 bg-slate-800/30 text-slate-400 hover:border-slate-600'
                    }`}>
                    <span>{u.icon}</span>
                    <div>
                      <div className="font-medium">{u.name}</div>
                      <div className="text-[10px] text-slate-500">uid={u.uid} gid={u.group}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">chmod</h4>
              <div className="flex gap-2">
                <select value={chmodTarget} onChange={e => setChmodTarget(Number(e.target.value))}
                  className="flex-1 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-2 font-mono text-xs text-slate-300 outline-none">
                  {files.map((f, i) => <option key={i} value={i}>{f.name}</option>)}
                </select>
                <input value={chmodValue} onChange={e => setChmodValue(e.target.value)} maxLength={4}
                  className="w-20 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-2 font-mono text-xs text-slate-300 outline-none" placeholder="644" />
                <button onClick={applyChmod}
                  className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-cyan-400">
                  Apply
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reproduce Script</h4>
              <CodeBlock language="bash">{REPRODUCE_CODE}</CodeBlock>
            </div>

            <div className="space-y-3">
              {TEACHING.map(b => (
                <motion.div key={b.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.3 }} className="rounded-xl border border-slate-700/40 bg-slate-800/30 p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-base">{b.icon}</span>
                    <div>
                      <h4 className={`text-sm font-semibold ${b.color === 'cyan' ? 'text-cyan-400' : b.color === 'amber' ? 'text-amber-400' : 'text-emerald-400'}`}>{b.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400">{b.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        }
        right={
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-700/50 bg-slate-800/30">
              <div className="border-b border-slate-700/40 px-5 py-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-200">File Permissions</h3>
                  <span className="rounded-full bg-slate-700/50 px-2 py-0.5 text-[10px] text-slate-400">
                    {activeUser.icon} {activeUser.name}
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-700/30 text-left">
                      <th className="px-4 py-2 font-medium text-slate-500">Mode</th>
                      <th className="px-4 py-2 font-medium text-slate-500">Owner</th>
                      <th className="px-4 py-2 font-medium text-slate-500">File</th>
                      <th className="px-4 py-2 font-medium text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {files.map((f, i) => {
                      const canR = checkAccess(activeUser, f, 'read')
                      const canW = checkAccess(activeUser, f, 'write')
                      const canX = checkAccess(activeUser, f, 'execute')
                      return (
                        <tr key={i} className="border-b border-slate-800/50">
                          <td className="px-4 py-2.5 font-mono text-slate-400">{f.display}</td>
                          <td className="px-4 py-2.5 text-slate-500">{f.owner}:{f.group}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-300">{f.name.split('/').pop()}</td>
                          <td className="px-4 py-2.5">
                            <div className="flex gap-1">
                              {[{ l: 'R', a: 'read', ok: canR }, { l: 'W', a: 'write', ok: canW }, { l: 'X', a: 'execute', ok: canX }].map(x => (
                                <button key={x.l} onClick={() => tryAccess(f, x.a)}
                                  className={`h-6 w-6 rounded text-[10px] font-bold transition-colors ${
                                    x.ok ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25' : 'bg-red-500/10 text-red-400/60 hover:bg-red-500/20'
                                  }`}>
                                  {x.l}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <OutputViewer logs={logs} title={`${activeUser.name}@linux:~$`} />
          </div>
        }
      />
    </LabContainer>
  )
}
