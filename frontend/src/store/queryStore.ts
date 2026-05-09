import { create } from 'zustand'
import type { QueryExecuteResponse, QueryHistoryRead } from '@/types'

interface QueryState {
  // Current query
  prompt: string
  isExecuting: boolean
  lastResult: QueryExecuteResponse | null
  error: string | null

  // History
  history: QueryHistoryRead[]
  isLoadingHistory: boolean

  // Actions
  setPrompt: (prompt: string) => void
  setExecuting: (v: boolean) => void
  setResult: (r: QueryExecuteResponse | null) => void
  setError: (e: string | null) => void
  setHistory: (h: QueryHistoryRead[]) => void
  setLoadingHistory: (v: boolean) => void
  toggleFavoriteInHistory: (id: number, value: boolean) => void
  clearResult: () => void
}

export const useQueryStore = create<QueryState>()((set) => ({
  prompt: '',
  isExecuting: false,
  lastResult: null,
  error: null,
  history: [],
  isLoadingHistory: false,

  setPrompt: (prompt) => set({ prompt }),
  setExecuting: (isExecuting) => set({ isExecuting }),
  setResult: (lastResult) => set({ lastResult, error: null }),
  setError: (error) => set({ error }),
  setHistory: (history) => set({ history }),
  setLoadingHistory: (isLoadingHistory) => set({ isLoadingHistory }),
  toggleFavoriteInHistory: (id, value) =>
    set((state) => ({
      history: state.history.map((h) =>
        h.id === id ? { ...h, is_favorite: value } : h
      ),
    })),
  clearResult: () => set({ lastResult: null, error: null, prompt: '' }),
}))
