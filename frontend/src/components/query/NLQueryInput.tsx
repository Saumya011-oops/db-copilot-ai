import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowUp,
  Sparkles,
  ChevronRight,
  CornerDownLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const SUGGESTIONS = [
  'Show me the top 10 customers by revenue',
  'How many open support tickets are there by priority?',
  'Which products have the highest return rate?',
  'Show monthly revenue trends for the last 6 months',
  'Find all customers with overdue invoices',
  'Which sales reps closed the most deals last quarter?',
]

interface NLQueryInputProps {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  loading: boolean
  disabled?: boolean
}

export function NLQueryInput({ value, onChange, onSubmit, loading, disabled }: NLQueryInputProps) {
  const [isFocused, setIsFocused] = useState(false)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      onSubmit()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Input area */}
      <div className="p-4 flex-1 flex flex-col">
        <div
          className={cn(
            'relative flex-1 flex flex-col rounded-2xl border transition-all duration-200',
            isFocused
              ? 'border-indigo-500/40 shadow-lg shadow-indigo-500/5 bg-zinc-900/80'
              : 'border-white/8 bg-zinc-900/50'
          )}
        >
          <textarea
            id="nl-query-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={`Ask anything about your data…\n\ne.g. "Show me monthly revenue for Q4"`}
            disabled={disabled || loading}
            className="flex-1 resize-none bg-transparent px-4 pt-4 pb-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none min-h-[120px] font-sans leading-relaxed"
          />

          {/* Footer bar */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/5">
            <div className="flex items-center gap-2 text-xs text-zinc-600">
              <CornerDownLeft className="h-3 w-3" />
              <span>{'⌘ Enter to run'}</span>
            </div>

            <button
              id="btn-run-query"
              onClick={onSubmit}
              disabled={!value.trim() || loading || disabled}
              className={cn(
                'flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all',
                value.trim() && !loading && !disabled
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/20'
                  : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              )}
            >
              {loading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                  </motion.div>
                  Generating
                </>
              ) : (
                <>
                  <ArrowUp className="h-3.5 w-3.5" />
                  Run Query
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      <div className="px-4 pb-4 space-y-2">
        <p className="text-xs font-medium text-zinc-600 px-1">Suggested queries</p>
        <div className="space-y-1">
          <AnimatePresence>
            {SUGGESTIONS.slice(0, 4).map((s, i) => (
              <motion.button
                key={s}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => onChange(s)}
                className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-white/4 transition-all text-left group"
              >
                <ChevronRight className="h-3 w-3 text-zinc-700 shrink-0 group-hover:text-indigo-400 transition-colors" />
                <span className="truncate">{s}</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
