import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={cn(
        'flex flex-col items-center justify-center gap-4 py-16 px-8 text-center',
        className
      )}
    >
      <div className="h-14 w-14 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-center">
        <Icon className="h-6 w-6 text-zinc-500" />
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-zinc-200">{title}</p>
        {description && (
          <p className="text-sm text-zinc-500 max-w-xs">{description}</p>
        )}
      </div>
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  )
}
