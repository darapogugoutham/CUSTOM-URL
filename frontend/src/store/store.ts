import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/services/auth'

interface AuthStore {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean

  setUser: (user: User | null) => void
  setTokens: (accessToken: string, refreshToken: string) => void
  clearAuth: () => void
  setLoading: (loading: boolean) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setTokens: (accessToken, refreshToken) =>
        set({
          accessToken,
          refreshToken,
          isAuthenticated: true,
        }),

      clearAuth: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        }),

      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

interface URLStore {
  urls: any[]
  recentURLs: any[]
  topURLs: any[]

  setURLs: (urls: any[]) => void
  setRecentURLs: (urls: any[]) => void
  setTopURLs: (urls: any[]) => void
  addURL: (url: any) => void
  removeURL: (urlId: number) => void
}

export const useURLStore = create<URLStore>((set) => ({
  urls: [],
  recentURLs: [],
  topURLs: [],

  setURLs: (urls) => set({ urls }),
  setRecentURLs: (urls) => set({ recentURLs: urls }),
  setTopURLs: (urls) => set({ topURLs: urls }),

  addURL: (url) =>
    set((state) => ({
      urls: [url, ...state.urls],
      recentURLs: [url, ...state.recentURLs].slice(0, 10),
    })),

  removeURL: (urlId) =>
    set((state) => ({
      urls: state.urls.filter((url) => url.id !== urlId),
      recentURLs: state.recentURLs.filter((url) => url.id !== urlId),
    })),
}))
