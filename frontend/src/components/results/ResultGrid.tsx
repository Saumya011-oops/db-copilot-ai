import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Download,
  Maximize2,
  Filter,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { QueryResultTable } from '@/types'

interface ResultGridProps {
  data: QueryResultTable
}

type SortDir = 'asc' | 'desc' | null

export function ResultGrid({ data }: ResultGridProps) {
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<SortDir>(null)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 50

  const handleSort = (col: string) => {
    if (sortCol !== col) {
      setSortCol(col)
      setSortDir('asc')
    } else if (sortDir === 'asc') {
      setSortDir('desc')
    } else {
      setSortCol(null)
      setSortDir(null)
    }
    setPage(0)
  }

  const filtered = useMemo(() => {
    if (!filter) return data.rows
    const q = filter.toLowerCase()
    return data.rows.filter((row) =>
      data.columns.some((col) =>
        String(row[col] ?? '').toLowerCase().includes(q)
      )
    )
  }, [data, filter])

  const sorted = useMemo(() => {
    if (!sortCol || !sortDir) return filtered
    return [...filtered].sort((a, b) => {
      const av = a[sortCol], bv = b[sortCol]
      const cmp = av == null ? 1 : bv == null ? -1 : (av as string | number) < (bv as string | number) ? -1 : (av as string | number) > (bv as string | number) ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortCol, sortDir])

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE)
  const paged = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const exportCSV = () => {
    const header = data.columns.join(',')
    const rows = data.rows.map((r) =>
      data.columns.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(',')
    )
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'query_results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const SortIcon = ({ col }: { col: string }) => {
    if (sortCol !== col) return <ChevronsUpDown className="h-3 w-3 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
    if (sortDir === 'asc') return <ChevronUp className="h-3 w-3 text-indigo-400" />
    return <ChevronDown className="h-3 w-3 text-indigo-400" />
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 shrink-0">
        <div className="relative flex-1 max-w-xs">
          <Filter className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
          <input
            id="result-filter"
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(0) }}
            placeholder="Filter results…"
            className="w-full bg-zinc-900/60 border border-white/8 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500/40 transition-all"
          />
        </div>
        <div className="text-xs text-zinc-500 ml-auto">
          {sorted.length.toLocaleString()} rows
        </div>
        <button
          id="btn-export-csv"
          onClick={exportCSV}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/8 text-zinc-400 hover:text-zinc-200 hover:border-white/15 text-xs transition-all"
        >
          <Download className="h-3.5 w-3.5" />
          CSV
        </button>
        <button className="p-1.5 rounded-lg border border-white/8 text-zinc-400 hover:text-zinc-200 hover:border-white/15 transition-all">
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-zinc-900/95 backdrop-blur-sm z-10">
            <tr className="border-b border-white/6">
              <th className="w-10 px-3 py-3 text-left text-zinc-600 font-medium">#</th>
              {data.columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className="px-3 py-3 text-left text-zinc-400 font-semibold cursor-pointer select-none hover:text-zinc-200 transition-colors group whitespace-nowrap"
                >
                  <div className="flex items-center gap-1.5">
                    {col}
                    <SortIcon col={col} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(i * 0.01, 0.15) }}
                className="border-b border-white/3 hover:bg-white/2 transition-colors group"
              >
                <td className="px-3 py-2.5 text-zinc-700 font-mono">
                  {page * PAGE_SIZE + i + 1}
                </td>
                {data.columns.map((col) => {
                  const val = row[col]
                  const isNull = val === null || val === undefined
                  const isNum = typeof val === 'number'
                  return (
                    <td
                      key={col}
                      className={cn(
                        'px-3 py-2.5 max-w-[200px]',
                        isNull ? 'text-zinc-700 italic' : isNum ? 'text-blue-400 font-mono' : 'text-zinc-300'
                      )}
                    >
                      <span className="block truncate">
                        {isNull ? 'NULL' : String(val)}
                      </span>
                    </td>
                  )
                })}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-white/5 shrink-0">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-3 py-1.5 rounded-lg border border-white/8 text-xs text-zinc-400 disabled:opacity-40 hover:border-white/15 hover:text-zinc-200 transition-all"
          >
            Previous
          </button>
          <span className="text-xs text-zinc-500">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1.5 rounded-lg border border-white/8 text-xs text-zinc-400 disabled:opacity-40 hover:border-white/15 hover:text-zinc-200 transition-all"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
