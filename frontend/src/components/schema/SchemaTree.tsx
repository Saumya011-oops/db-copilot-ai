import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Table2, Key, Link2, Search } from 'lucide-react'
import { cn, getDataTypeColor } from '@/lib/utils'
import type { TableMeta } from '@/types'

interface SchemaTreeProps {
  tables: TableMeta[]
}

function TypeBadge({ type }: { type: string }) {
  return (
    <span className={cn('text-xs font-mono font-medium', getDataTypeColor(type))}>
      {type}
    </span>
  )
}

function TableNode({ table }: { table: TableMeta }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-xl border border-white/5 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-3 w-full px-4 py-3 hover:bg-white/3 transition-colors group text-left"
      >
        <ChevronRight
          className={cn(
            'h-3.5 w-3.5 text-zinc-600 transition-transform duration-200 shrink-0',
            open && 'rotate-90'
          )}
        />
        <div className="h-7 w-7 rounded-lg bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center shrink-0">
          <Table2 className="h-3.5 w-3.5 text-indigo-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-zinc-200 font-mono truncate">{table.name}</p>
          <p className="text-xs text-zinc-600">{table.columns.length} columns</p>
        </div>
        {table.foreign_keys.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-zinc-600 shrink-0">
            <Link2 className="h-3 w-3" />
            {table.foreign_keys.length}
          </div>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-white/5 overflow-hidden"
          >
            <div className="bg-zinc-950/50">
              {table.columns.map((col) => (
                <div
                  key={col.name}
                  className="flex items-center gap-3 px-5 py-2.5 border-b border-white/3 last:border-0 hover:bg-white/2 transition-colors"
                >
                  {col.is_primary_key ? (
                    <Key className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <div className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="text-xs text-zinc-300 font-mono flex-1 truncate">{col.name}</span>
                  <TypeBadge type={col.data_type} />
                  {col.nullable && (
                    <span className="text-xs text-zinc-700 shrink-0">nullable</span>
                  )}
                </div>
              ))}

              {/* Foreign keys */}
              {table.foreign_keys.length > 0 && (
                <div className="px-5 py-3 bg-zinc-900/50 border-t border-white/5">
                  <p className="text-xs font-medium text-zinc-600 mb-2">Foreign Keys</p>
                  {table.foreign_keys.map((fk, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs mb-1.5 last:mb-0">
                      <Link2 className="h-3 w-3 text-zinc-600 shrink-0" />
                      <span className="text-zinc-500 font-mono">
                        {fk.constrained_columns.join(', ')}
                      </span>
                      <span className="text-zinc-700">→</span>
                      <span className="text-indigo-400 font-mono">
                        {fk.referred_table}.{fk.referred_columns.join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function SchemaTree({ tables }: SchemaTreeProps) {
  const [search, setSearch] = useState('')

  const filtered = tables.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-4 border-b border-white/5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            id="schema-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tables…"
            className="w-full bg-zinc-900/60 border border-white/8 rounded-xl pl-9 pr-4 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/40 transition-all"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex gap-4">
          <div className="text-center">
            <p className="text-lg font-bold text-zinc-100">{tables.length}</p>
            <p className="text-xs text-zinc-500">Tables</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-zinc-100">
              {tables.reduce((s, t) => s + t.columns.length, 0)}
            </p>
            <p className="text-xs text-zinc-500">Columns</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-zinc-100">
              {tables.reduce((s, t) => s + t.foreign_keys.length, 0)}
            </p>
            <p className="text-xs text-zinc-500">Relations</p>
          </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filtered.map((table) => (
          <TableNode key={table.name} table={table} />
        ))}
      </div>
    </div>
  )
}
