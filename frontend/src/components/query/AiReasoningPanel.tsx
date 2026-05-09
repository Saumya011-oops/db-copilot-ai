import { motion } from 'framer-motion'
import {
  Brain,
  Table2,
  GitMerge,
  Lightbulb,
  Clock,
  ChevronRight,
} from 'lucide-react'
import { formatMs } from '@/lib/utils'
import type { QueryExecuteResponse } from '@/types'

interface AiReasoningPanelProps {
  result: QueryExecuteResponse
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ElementType
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
        <Icon className="h-3.5 w-3.5 text-indigo-400" />
        {title}
      </div>
      {children}
    </div>
  )
}

export function AiReasoningPanel({ result }: AiReasoningPanelProps) {
  // Extract table names from SQL
  const tableMatches = result.sql.match(/\bFROM\s+(\w+)|\bJOIN\s+(\w+)/gi) ?? []
  const tables = [...new Set(
    tableMatches.map((m) => m.split(/\s+/)[1]?.replace(/\bas\b.*/i, '').trim()).filter(Boolean)
  )]

  const hasJoin = /\bJOIN\b/i.test(result.sql)
  const joinTypes = [
    result.sql.match(/\bINNER JOIN\b/gi) && 'INNER JOIN',
    result.sql.match(/\bLEFT JOIN\b/gi) && 'LEFT JOIN',
    result.sql.match(/\bRIGHT JOIN\b/gi) && 'RIGHT JOIN',
    result.sql.match(/\bFULL JOIN\b/gi) && 'FULL JOIN',
  ].filter(Boolean) as string[]

  return (
    <motion.div
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full overflow-y-auto space-y-5 p-5"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <div className="h-7 w-7 rounded-lg bg-violet-500/12 border border-violet-500/20 flex items-center justify-center">
          <Brain className="h-3.5 w-3.5 text-violet-400" />
        </div>
        <div>
          <p className="text-xs font-semibold text-zinc-200">AI Reasoning</p>
          <p className="text-xs text-zinc-500">Query analysis & insights</p>
        </div>
      </div>

      {/* Execution time */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800/50 border border-white/5">
        <Clock className="h-3.5 w-3.5 text-zinc-500" />
        <span className="text-xs text-zinc-400">Executed in</span>
        <span className="text-xs font-semibold text-indigo-400 ml-auto">
          {formatMs(result.execution_time_ms)}
        </span>
      </div>

      {/* Explanation */}
      <Section icon={Brain} title="Explanation">
        <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-900/60 rounded-xl p-3 border border-white/5">
          {result.explanation}
        </p>
      </Section>

      {/* Tables */}
      {tables.length > 0 && (
        <Section icon={Table2} title="Tables Used">
          <div className="flex flex-wrap gap-1.5">
            {tables.map((t) => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-lg bg-indigo-500/8 border border-indigo-500/15 text-xs text-indigo-400 font-mono font-medium"
              >
                {t}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Joins */}
      {hasJoin && (
        <Section icon={GitMerge} title="Joins Detected">
          <div className="space-y-1.5">
            {joinTypes.length > 0 ? (
              joinTypes.map((jt) => (
                <div key={jt} className="flex items-center gap-2 text-xs text-zinc-400">
                  <ChevronRight className="h-3 w-3 text-zinc-600" />
                  <span className="font-mono text-amber-400">{jt}</span>
                </div>
              ))
            ) : (
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <ChevronRight className="h-3 w-3 text-zinc-600" />
                <span>JOIN detected</span>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* Optimization tip */}
      {result.optimization_tip && (
        <Section icon={Lightbulb} title="Optimization Tip">
          <div className="flex gap-2.5 p-3 rounded-xl bg-amber-500/6 border border-amber-500/15">
            <Lightbulb className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300/80 leading-relaxed">
              {result.optimization_tip}
            </p>
          </div>
        </Section>
      )}

      {/* Chart suggestions */}
      {result.chart_suggestions?.length > 0 && (
        <Section icon={Brain} title="Chart Suggestions">
          <div className="space-y-2">
            {result.chart_suggestions.map((cs, i) => (
              <div
                key={i}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-zinc-800/50 border border-white/5"
              >
                <div className="h-6 w-6 rounded-md bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center shrink-0">
                  <span className="text-xs text-indigo-400 font-semibold uppercase">{cs.type[0]}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-300 truncate">{cs.title}</p>
                  <p className="text-xs text-zinc-500">{cs.x_key} → {cs.y_key}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}
    </motion.div>
  )
}
