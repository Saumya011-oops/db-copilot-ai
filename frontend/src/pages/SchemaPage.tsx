import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TableProperties, Database, RefreshCw, Loader2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { connectionsApi } from '@/api/connections'
import { useConnectionStore } from '@/store/connectionStore'
import { SchemaTree } from '@/components/schema/SchemaTree'
import { EmptyState } from '@/components/shared/EmptyState'
import { SkeletonCard } from '@/components/shared/SkeletonLoader'
import type { SchemaSnapshot } from '@/types'

export function SchemaPage() {
  const navigate = useNavigate()
  const { connections, activeConnectionId } = useConnectionStore()
  const activeConnection = connections.find(c => c.id === activeConnectionId) ?? null
  const [schema, setSchema] = useState<SchemaSnapshot | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadSchema = async () => {
    if (!activeConnectionId) return
    setLoading(true)
    setError('')
    try {
      const data = await connectionsApi.getSchema(activeConnectionId)
      setSchema(data)
    } catch {
      setError('Failed to load schema. Check your connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSchema()
  }, [activeConnectionId]) // eslint-disable-line

  if (!activeConnection) {
    return (
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={Database}
          title="No database connected"
          description="Connect a database to explore its schema"
          action={
            <button
              onClick={() => navigate('/app/connect')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
            >
              Connect Database
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Page header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 shrink-0">
        <div>
          <div className="flex items-center gap-2.5">
            <TableProperties className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-zinc-100">{activeConnection.database_name}</h2>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            {activeConnection.host}:{activeConnection.port}
          </p>
        </div>
        <button
          onClick={loadSchema}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/8 text-zinc-400 hover:text-zinc-200 hover:border-white/15 text-sm transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {loading && !schema ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <p className="text-sm text-red-400">{error}</p>
              <button
                onClick={loadSchema}
                className="mt-3 text-xs text-indigo-400 hover:text-indigo-300"
              >
                Try again
              </button>
            </motion.div>
          </div>
        ) : schema ? (
          <SchemaTree tables={schema.tables} />
        ) : null}
      </div>
    </div>
  )
}
