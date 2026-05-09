import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Database, MessageSquare, BarChart2, Code2, AlertCircle, Sparkles } from 'lucide-react'
import { NLQueryInput } from '@/components/query/NLQueryInput'
import { SqlViewer } from '@/components/query/SqlViewer'
import { AiReasoningPanel } from '@/components/query/AiReasoningPanel'
import { ResultGrid } from '@/components/results/ResultGrid'
import { ChartRenderer } from '@/components/results/ChartRenderer'
import { EmptyState } from '@/components/shared/EmptyState'
import { useConnectionStore } from '@/store/connectionStore'
import { useQueryStore } from '@/store/queryStore'
import { queryApi } from '@/api/query'
import { cn } from '@/lib/utils'

type ResultTab = 'table' | 'chart'

export function QueryWorkspacePage() {
  const navigate = useNavigate()
  const { connections, activeConnectionId } = useConnectionStore()
  const activeConnection = connections.find(c => c.id === activeConnectionId) ?? null
  const {
    prompt, setPrompt,
    isExecuting, setExecuting,
    lastResult, setResult,
    error, setError,
  } = useQueryStore()
  const [editedSql, setEditedSql] = useState('')
  const [resultTab, setResultTab] = useState<ResultTab>('table')

  const handleExecute = async () => {
    if (!activeConnectionId || !prompt.trim()) return
    setExecuting(true)
    setError(null)
    try {
      const res = await queryApi.execute({
        connection_id: activeConnectionId,
        prompt: prompt.trim(),
      })
      setResult(res)
      setEditedSql(res.sql)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(msg ?? 'Query failed. Please try again.')
    } finally {
      setExecuting(false)
    }
  }

  // No connection state
  if (!activeConnection) {
    return (
      <div className="h-full flex items-center justify-center">
        <EmptyState
          icon={Database}
          title="No database connected"
          description="Connect a database first to start querying with AI"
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
    <div className="h-full flex overflow-hidden">
      {/* ── Left: NL Input ── */}
      <div className="w-[280px] shrink-0 border-r border-white/5 flex flex-col bg-[#0f0f11]">
        <div className="px-4 pt-4 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-indigo-400" />
            <p className="text-sm font-semibold text-zinc-200">Ask AI</p>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">Natural language to SQL</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <NLQueryInput
            value={prompt}
            onChange={setPrompt}
            onSubmit={handleExecute}
            loading={isExecuting}
          />
        </div>
      </div>

      {/* ── Center: SQL Editor ── */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-white/5">
        <div className="px-4 py-3 border-b border-white/5 flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-zinc-500" />
            <p className="text-sm font-semibold text-zinc-300">SQL Editor</p>
          </div>
          {lastResult && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xs text-zinc-500">{lastResult.result.row_count} rows</span>
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span className="text-xs text-indigo-400">AI generated</span>
            </div>
          )}
        </div>

        {/* SQL Viewer */}
        <div className="flex-1 min-h-0 overflow-hidden">
          {isExecuting ? (
            <div className="h-full flex flex-col items-center justify-center gap-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="h-8 w-8 text-indigo-400" />
              </motion.div>
              <p className="text-sm text-zinc-400">Generating SQL…</p>
              <p className="text-xs text-zinc-600">Analyzing your schema and prompt</p>
            </div>
          ) : lastResult ? (
            <SqlViewer
              value={editedSql}
              onChange={setEditedSql}
              readOnly={false}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <EmptyState
                icon={Code2}
                title="Ask your first question"
                description="Type a question in natural language and the AI will generate SQL for you"
              />
            </div>
          )}
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-start gap-2.5 mx-4 mb-3 p-3 rounded-xl bg-red-500/8 border border-red-500/15 text-sm text-red-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results panel */}
        {lastResult && (
          <div className="h-64 border-t border-white/5 flex flex-col shrink-0">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-white/5 shrink-0">
              {(['table', 'chart'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setResultTab(tab)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                    resultTab === tab
                      ? 'bg-zinc-800 text-zinc-200'
                      : 'text-zinc-500 hover:text-zinc-300'
                  )}
                >
                  {tab === 'table' ? (
                    <Database className="h-3.5 w-3.5" />
                  ) : (
                    <BarChart2 className="h-3.5 w-3.5" />
                  )}
                  {tab === 'table' ? 'Results' : 'Chart'}
                </button>
              ))}
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {resultTab === 'table' ? (
                <ResultGrid data={lastResult.result} />
              ) : lastResult.chart_suggestions?.length ? (
                <ChartRenderer
                  suggestion={lastResult.chart_suggestions[0]}
                  data={lastResult.result}
                />
              ) : (
                <EmptyState
                  icon={BarChart2}
                  title="No chart suggestion"
                  description="Try a query that returns numeric data"
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Right: AI Reasoning ── */}
      <div className="w-[260px] shrink-0 bg-[#0f0f11] flex flex-col">
        <div className="px-4 py-3 border-b border-white/5">
          <p className="text-sm font-semibold text-zinc-200">AI Insights</p>
          <p className="text-xs text-zinc-500 mt-0.5">Query analysis & reasoning</p>
        </div>
        <div className="flex-1 overflow-hidden">
          {lastResult ? (
            <AiReasoningPanel result={lastResult} />
          ) : (
            <EmptyState
              icon={Sparkles}
              title="No insights yet"
              description="Run a query to see AI reasoning and optimization tips"
            />
          )}
        </div>
      </div>
    </div>
  )
}
