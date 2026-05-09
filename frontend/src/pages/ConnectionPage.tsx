import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Database,
  Server,
  Link2,
  CheckCircle2,
  XCircle,
  Loader2,
  Plus,
  Clock,
  ChevronRight,
  Globe,
} from 'lucide-react'
import { connectionsApi } from '@/api/connections'
import { useConnectionStore } from '@/store/connectionStore'
import { cn, formatRelativeTime } from '@/lib/utils'
import type { ConnectionCreate, ConnectionRead } from '@/types'
import { useNavigate } from 'react-router-dom'

type ConnectMode = 'form' | 'uri'

export function ConnectionPage() {
  const navigate = useNavigate()
  const { connections, setConnections, addConnection, setActiveConnection } = useConnectionStore()
  const [mode, setMode] = useState<ConnectMode>('form')
  const [loading, setLoading] = useState(false)
  const [testLoading, setTestLoading] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Form fields
  const [name, setName] = useState('')
  const [host, setHost] = useState('localhost')
  const [port, setPort] = useState('5432')
  const [dbName, setDbName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [uri, setUri] = useState('')

  useEffect(() => {
    connectionsApi.list().then(setConnections).catch(() => {})
  }, [setConnections])

  const buildPayload = (): ConnectionCreate => {
    if (mode === 'uri') return { name, uri }
    return {
      name,
      host,
      port: parseInt(port),
      database_name: dbName,
      username,
      password,
    }
  }

  const handleTest = async () => {
    setTestLoading(true)
    setTestResult(null)
    setError('')
    try {
      const res = await connectionsApi.test(buildPayload())
      setTestResult({
        ok: res.ok,
        message: `Connected to ${res.database_name} — ${res.tables_found} tables found`,
      })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setTestResult({ ok: false, message: msg ?? 'Connection failed' })
    } finally {
      setTestLoading(false)
    }
  }

  const handleConnect = async () => {
    if (!name.trim()) { setError('Connection name is required'); return }
    setLoading(true)
    setError('')
    try {
      const conn = await connectionsApi.create(buildPayload())
      addConnection(conn)
      setSuccess(true)
      setTimeout(() => navigate('/app/query'), 1500)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(msg ?? 'Failed to create connection')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectSaved = (c: ConnectionRead) => {
    setActiveConnection(c.id)
    navigate('/app/query')
  }

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-5xl mx-auto p-8">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-2xl font-bold text-zinc-100 tracking-tight">Connect a database</h2>
          <p className="text-sm text-zinc-500 mt-1.5">
            Add a PostgreSQL connection to start querying with AI
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* ── Left: form ── */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-3 space-y-5"
          >
            {/* Mode switcher */}
            <div className="flex p-1 bg-zinc-900 rounded-xl border border-white/5 w-fit">
              {(['form', 'uri'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => { setMode(m); setTestResult(null); setError('') }}
                  className={cn(
                    'flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                    mode === m
                      ? 'bg-zinc-800 text-zinc-100 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-300'
                  )}
                >
                  {m === 'form' ? <Server className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                  {m === 'form' ? 'Connection Form' : 'Connection URI'}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/8 bg-zinc-900/60 backdrop-blur-sm p-6 space-y-5">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Connection Name</label>
                <input
                  id="conn-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="My Production DB"
                  className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>

              <AnimatePresence mode="wait">
                {mode === 'uri' ? (
                  <motion.div
                    key="uri"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="space-y-1.5"
                  >
                    <label className="text-xs font-medium text-zinc-400">Connection URI</label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                      <textarea
                        id="conn-uri"
                        value={uri}
                        onChange={(e) => setUri(e.target.value)}
                        placeholder="postgresql://user:password@localhost:5432/dbname"
                        rows={3}
                        className="w-full bg-zinc-800/60 border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono resize-none"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5 col-span-2 sm:col-span-1">
                        <label className="text-xs font-medium text-zinc-400">Host</label>
                        <input
                          id="conn-host"
                          value={host}
                          onChange={(e) => setHost(e.target.value)}
                          placeholder="localhost"
                          className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400">Port</label>
                        <input
                          id="conn-port"
                          value={port}
                          onChange={(e) => setPort(e.target.value)}
                          placeholder="5432"
                          className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-400">Database Name</label>
                      <input
                        id="conn-dbname"
                        value={dbName}
                        onChange={(e) => setDbName(e.target.value)}
                        placeholder="my_database"
                        className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400">Username</label>
                        <input
                          id="conn-username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="postgres"
                          className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-zinc-400">Password</label>
                        <input
                          id="conn-password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-zinc-800/60 border border-white/8 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Test result */}
              <AnimatePresence>
                {testResult && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm',
                      testResult.ok
                        ? 'bg-emerald-500/8 border border-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/8 border border-red-500/15 text-red-400'
                    )}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{testResult.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <p className="text-xs text-red-400 bg-red-500/8 border border-red-500/15 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  id="btn-test-connection"
                  onClick={handleTest}
                  disabled={testLoading || loading}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-zinc-300 text-sm font-medium hover:border-white/20 hover:text-zinc-100 transition-all disabled:opacity-50"
                >
                  {testLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Test Connection
                </button>

                <button
                  id="btn-save-connection"
                  onClick={handleConnect}
                  disabled={loading || success}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm rounded-xl py-2.5 transition-all disabled:opacity-60 shadow-lg shadow-indigo-500/15"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : success ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Connected!
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Save & Connect
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {/* ── Right: saved connections ── */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-zinc-500" />
              <h3 className="text-sm font-medium text-zinc-400">Saved Connections</h3>
            </div>

            {connections.length === 0 ? (
              <div className="rounded-2xl border border-white/5 bg-zinc-900/40 p-6 text-center">
                <Database className="h-8 w-8 text-zinc-700 mx-auto mb-2" />
                <p className="text-sm text-zinc-600">No saved connections yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {connections.map((c) => (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => handleSelectSaved(c)}
                    className="w-full flex items-center gap-3 rounded-xl border border-white/6 bg-zinc-900/50 hover:bg-zinc-900 hover:border-white/12 p-4 text-left transition-all group"
                  >
                    <div className="h-9 w-9 rounded-lg bg-zinc-800 border border-white/5 flex items-center justify-center shrink-0 group-hover:border-indigo-500/20 transition-colors">
                      <Database className="h-4 w-4 text-zinc-500 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-200 truncate">{c.database_name}</p>
                      <p className="text-xs text-zinc-500 truncate">{c.host}:{c.port}</p>
                      <p className="text-xs text-zinc-600">{formatRelativeTime(c.created_at)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium',
                        c.health_status === 'healthy'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-zinc-800 text-zinc-500'
                      )}>
                        {c.health_status}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  )
}
