import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserRead } from '@/types'

interface AuthState {
  token: string | null
  user: UserRead | null
  setAuth: (token: string, user: UserRead) => void
  logout: () => void
  isAuthenticated: boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      get isAuthenticated() {
        return !!get().token
      },
      setAuth: (token, user) => {
        localStorage.setItem('access_token', token)
        set({ token, user })
      },
      logout: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user')
        set({ token: null, user: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)
