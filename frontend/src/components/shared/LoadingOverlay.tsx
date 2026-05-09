import { motion, AnimatePresence } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LoadingOverlayProps {
  show: boolean
  message?: string
  className?: string
}

export function LoadingOverlay({ show, message = 'Loading…', className }: LoadingOverlayProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            'absolute inset-0 z-50 flex flex-col items-center justify-center gap-3',
            'bg-zinc-950/80 backdrop-blur-sm rounded-xl',
            className
          )}
        >
          <Loader2 className="h-7 w-7 text-indigo-400 animate-spin" />
          <p className="text-sm text-zinc-400">{message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function InlineLoader({ message }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 text-zinc-500 text-sm">
      <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
      {message && <span>{message}</span>}
    </div>
  )
}
