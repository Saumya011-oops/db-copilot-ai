import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Database,
  MessageSquareCode,
  History,
  TableProperties,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
  Circle,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useConnectionStore } from '@/store/connectionStore'
import { useAuthStore } from '@/store/authStore'
import { getInitials } from '@/lib/utils'

const navItems = [
  { to: '/app/query', icon: MessageSquareCode, label: 'Query' },
  { to: '/app/connect', icon: Database, label: 'Connect' },
  { to: '/app/schema', icon: TableProperties, label: 'Schema' },
  { to: '/app/history', icon: History, label: 'History' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { connections, activeConnectionId } = useConnectionStore()
  const activeConnection = connections.find(c => c.id === activeConnectionId) ?? null
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <motion.div
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen border-r border-white/5 bg-[#0f0f11] shrink-0 z-20"
    >
      {/* Logo */}
      <div className="flex items-center h-14 px-4 border-b border-white/5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="text-sm font-semibold text-zinc-100 whitespace-nowrap"
              >
                DB Copilot
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Connection status badge */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-3 mt-3 mb-1"
          >
            <div
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs',
                activeConnection
                  ? 'bg-emerald-500/8 border border-emerald-500/15 text-emerald-400'
                  : 'bg-zinc-900 border border-white/5 text-zinc-500'
              )}
            >
              <Circle
                className={cn(
                  'h-2 w-2 shrink-0',
                  activeConnection ? 'fill-emerald-400 text-emerald-400' : 'fill-zinc-600 text-zinc-600'
                )}
              />
              <span className="truncate font-medium">
                {activeConnection ? activeConnection.database_name : 'No database'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-all duration-150 group',
                isActive
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/4'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    isActive ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'
                  )}
                />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.12 }}
                      className="font-medium whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-white/5 p-2">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 w-full rounded-lg px-2.5 py-2 hover:bg-white/4 transition-colors group"
        >
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0 text-xs font-semibold text-white">
            {user ? getInitials(user.full_name) : 'U'}
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0 text-left"
              >
                <p className="text-xs font-medium text-zinc-200 truncate">
                  {user?.full_name ?? 'User'}
                </p>
                <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 h-6 w-6 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center hover:bg-zinc-700 transition-colors z-10"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3 text-zinc-400" />
        ) : (
          <ChevronLeft className="h-3 w-3 text-zinc-400" />
        )}
      </button>
    </motion.div>
  )
}
