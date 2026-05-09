import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  History,
  Star,
  Clock,
  CheckCircle2,
  XCircle,
  Code2,
  Search,
  Filter,
} from 'lucide-react'
import { queryApi } from '@/api/query'
import { useQueryStore } from '@/store/queryStore'
import { cn, formatRelativeTime, formatMs, truncate } from '@/lib/utils'
import { EmptyState } from '@/components/shared/EmptyState'
import { SkeletonCard } from '@/components/shared/SkeletonLoader'
import type { QueryHistoryRead } from '@/types'

type FilterType = 'all' | 'favorites' | 'failed'

export function HistoryPage() {
  const { history, setHistory, isLoadingHistory, setLoadingHistory, toggleFavoriteInHistory } =
    useQueryStore()
  const [filter, setFilter] = useState<FilterType>('all')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<number | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoadingHistory(true)
      try {
        const data = await queryApi.listHistory()
        setHistory(data)
      } catch {
        // noop
      } finally {
        setLoadingHistory(false)
      }
    }
    load()
  }, [setHistory, setLoadingHistory])

  const handleToggleFavorite = async (item: QueryHistoryRead) => {
    try {
      const res = await queryApi.toggleFavorite(item.id)
      toggleFavoriteInHistory(item.id, res.is_favorite)
    } catch {
      // noop
    }
  }

  const filtered = history.filter((h) => {
    if (filter === 'favorites' && !h.is_favorite) return false
    if (filter === 'failed' && h.status !== 'error') return false
    if (search) {
      const q = search.toLowerCase()
      return h.prompt.toLowerCase().includes(q) || h.generated_sql.toLowerCase().includes(q)
    }
    return true
  })

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 py-4 border-b border-white/5 shrink-0">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            id="history-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search history…"
            className="w-full bg-zinc-900/60 border border-white/8 rounded-xl pl-9 pr-4 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/40 transition-all"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-900 rounded-xl border border-white/5">
          {(['all', 'favorites', 'failed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                filter === f
                  ? 'bg-zinc-800 text-zinc-200'
                  : 'text-zinc-500 hover:text-zinc-300'
              )}
            >
              {f === 'favorites' && <Star className="h-3 w-3" />}
              {f === 'failed' && <XCircle className="h-3 w-3" />}
              {f === 'all' && <Filter className="h-3 w-3" />}
              {f}
            </button>
          ))}
        </div>

        <span className="text-xs text-zinc-500 ml-auto">{filtered.length} entries</span>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoadingHistory ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={History}
            title="No query history"
            description="Your executed queries will appear here"
          />
        ) : (
          <div className="space-y-2">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-2xl border border-white/6 bg-zinc-900/50 hover:border-white/10 transition-all overflow-hidden"
              >
                <button
                  onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  className="w-full flex items-start gap-4 p-4 text-left"
                >
                  {/* Status */}
                  <div className="shrink-0 mt-0.5">
                    {item.status === 'success' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200 leading-relaxed">
                      {truncate(item.prompt, 120)}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(item.created_at)}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-600">
                        <Code2 className="h-3 w-3" />
                        {formatMs(item.execution_time_ms)}
                      </div>
                    </div>
                  </div>

                  {/* Favorite */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleFavorite(item) }}
                    className="p-1 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <Star
                      className={cn(
                        'h-4 w-4 transition-colors',
                        item.is_favorite
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-zinc-700 hover:text-zinc-400'
                      )}
                    />
                  </button>
                </button>

                {/* Expanded: SQL */}
                {expanded === item.id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    className="border-t border-white/5 bg-zinc-950/60 px-4 py-3 overflow-hidden"
                  >
                    <p className="text-xs font-medium text-zinc-500 mb-2">Generated SQL</p>
                    <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed overflow-x-auto">
                      {item.generated_sql}
                    </pre>
                    {item.error_message && (
                      <p className="text-xs text-red-400 mt-2 bg-red-500/8 border border-red-500/15 rounded-lg p-2">
                        {item.error_message}
                      </p>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
