import { useLocation } from 'react-router-dom'
import { Database, Cpu, Circle, ChevronDown } from 'lucide-react'
import { useConnectionStore } from '@/store/connectionStore'
import { cn } from '@/lib/utils'

const PAGE_TITLES: Record<string, string> = {
  '/app/query': 'Query Workspace',
  '/app/connect': 'Database Connection',
  '/app/schema': 'Schema Explorer',
  '/app/history': 'Query History',
  '/app/settings': 'Settings',
}

export function Header() {
  const location = useLocation()
  const { connections, activeConnectionId, setActiveConnection } = useConnectionStore()
  const activeConnection = connections.find(c => c.id === activeConnectionId) ?? null

  const title = PAGE_TITLES[location.pathname] ?? 'DB Copilot AI'

  return (
    <header className="h-14 flex items-center justify-between px-6 border-b border-white/5 bg-[#0f0f11]/80 backdrop-blur-md shrink-0 z-10">
      {/* Page title */}
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-semibold text-zinc-100">{title}</h1>
      </div>

      {/* Right cluster */}
      <div className="flex items-center gap-3">
        {/* AI model badge */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/8 border border-violet-500/15 text-xs text-violet-400 font-medium">
          <Cpu className="h-3.5 w-3.5" />
          <span>Gemini 2.5 Flash</span>
        </div>

        {/* Connection switcher */}
        {connections.length > 0 && (
          <div className="relative group">
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/8 hover:border-white/15 transition-colors text-xs">
              <Database className="h-3.5 w-3.5 text-zinc-400" />
              <Circle
                className={cn(
                  'h-2 w-2 shrink-0',
                  activeConnection
                    ? 'fill-emerald-400 text-emerald-400'
                    : 'fill-zinc-600 text-zinc-600'
                )}
              />
              <span className="text-zinc-300 max-w-[120px] truncate">
                {activeConnection?.database_name ?? 'Select DB'}
              </span>
              <ChevronDown className="h-3 w-3 text-zinc-500" />
            </button>

            {/* Dropdown */}
            <div className="absolute right-0 top-full mt-1 w-52 rounded-xl border border-white/8 bg-zinc-900 shadow-lg shadow-black/40 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 overflow-hidden">
              {connections.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveConnection(c.id)}
                  className={cn(
                    'flex items-center gap-2.5 w-full px-3 py-2.5 text-xs text-left hover:bg-white/4 transition-colors',
                    activeConnection?.id === c.id
                      ? 'text-indigo-400'
                      : 'text-zinc-300'
                  )}
                >
                  <Database className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                  <div className="min-w-0">
                    <div className="font-medium truncate">{c.database_name}</div>
                    <div className="text-zinc-500 truncate">{c.host}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
