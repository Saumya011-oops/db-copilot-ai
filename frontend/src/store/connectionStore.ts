import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ConnectionRead } from '@/types'

interface ConnectionState {
  connections: ConnectionRead[]
  activeConnectionId: number | null
  setConnections: (connections: ConnectionRead[]) => void
  addConnection: (connection: ConnectionRead) => void
  setActiveConnection: (id: number | null) => void
}

export const useConnectionStore = create<ConnectionState>()(
  persist(
    (set, get) => ({
      connections: [],
      activeConnectionId: null,
      setConnections: (connections) => set({ connections }),
      addConnection: (connection) =>
        set((state) => ({
          connections: [connection, ...state.connections],
          activeConnectionId: connection.id,
        })),
      setActiveConnection: (id) => set({ activeConnectionId: id }),
    }),
    {
      name: 'connection-storage',
      partialize: (state) => ({
        connections: state.connections,
        activeConnectionId: state.activeConnectionId,
      }),
    }
  )
)
