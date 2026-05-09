import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { getInitials } from '@/lib/utils'
import { User, Shield, Cpu, Database, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useConnectionStore } from '@/store/connectionStore'

function SettingSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string
  description?: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/6 bg-zinc-900/50 overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center">
            <Icon className="h-3.5 w-3.5 text-indigo-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-200">{title}</p>
            {description && <p className="text-xs text-zinc-500">{description}</p>}
          </div>
        </div>
      </div>
      <div className="px-6 py-5 space-y-4">{children}</div>
    </motion.div>
  )
}

function SettingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-white/4 last:border-0">
      <span className="text-sm text-zinc-400">{label}</span>
      <span className="text-sm text-zinc-300 font-medium">{value}</span>
    </div>
  )
}

export function SettingsPage() {
  const { user, logout } = useAuthStore()
  const { connections } = useConnectionStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-2xl mx-auto p-8 space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h2 className="text-2xl font-bold text-zinc-100">Settings</h2>
          <p className="text-sm text-zinc-500 mt-1">Manage your account and preferences</p>
        </motion.div>

        {/* Profile */}
        <SettingSection icon={User} title="Profile" description="Your account information">
          <div className="flex items-center gap-4 pb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
              {user ? getInitials(user.full_name) : 'U'}
            </div>
            <div>
              <p className="text-base font-semibold text-zinc-100">{user?.full_name}</p>
              <p className="text-sm text-zinc-500">{user?.email}</p>
              <p className="text-xs text-zinc-600 mt-0.5">ID #{user?.id}</p>
            </div>
          </div>
          <SettingRow label="Full Name" value={user?.full_name ?? '-'} />
          <SettingRow label="Email" value={user?.email ?? '-'} />
        </SettingSection>

        {/* AI Model */}
        <SettingSection icon={Cpu} title="AI Model" description="Language model configuration">
          <SettingRow label="Active Model" value="Gemini 2.5 Flash" />
          <SettingRow label="Provider" value="Google DeepMind" />
          <SettingRow label="Query Row Limit" value="500 rows" />
          <SettingRow label="Retry Limit" value="1 retry" />
        </SettingSection>

        {/* Connections */}
        <SettingSection icon={Database} title="Connections" description="Your saved database connections">
          <SettingRow label="Total Connections" value={String(connections.length)} />
          {connections.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2 border-b border-white/4 last:border-0">
              <div>
                <p className="text-sm text-zinc-300 font-medium">{c.database_name}</p>
                <p className="text-xs text-zinc-600">{c.host}:{c.port} · @{c.username}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                c.health_status === 'healthy'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-zinc-800 text-zinc-500'
              }`}>
                {c.health_status}
              </span>
            </div>
          ))}
          {connections.length === 0 && (
            <p className="text-sm text-zinc-600 text-center py-4">No connections saved</p>
          )}
        </SettingSection>

        {/* Security */}
        <SettingSection icon={Shield} title="Security" description="Authentication and security settings">
          <SettingRow label="Authentication" value="JWT Bearer Token" />
          <SettingRow label="Token Expiry" value="24 hours" />
          <SettingRow label="Encryption" value="AES-256 (connection URIs)" />
        </SettingSection>

        {/* Danger zone */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-red-500/15 bg-red-500/4 p-6"
        >
          <p className="text-sm font-semibold text-red-400 mb-1">Sign Out</p>
          <p className="text-xs text-zinc-500 mb-4">
            You will be redirected to the login page.
          </p>
          <button
            id="btn-logout"
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/15 text-sm font-medium transition-all"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </motion.div>
      </div>
    </div>
  )
}
