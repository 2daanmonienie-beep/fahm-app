import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'
import type { UserTierInfo } from '../types/app.types'

interface AuthState {
  user: User | null
  userTier: UserTierInfo | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  loadUserTier: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  userTier: null,
  loading: true,

  initialize: async () => {
    const { data: { session } } = await supabase.auth.getSession()

    if (session?.user) {
      set({ user: session.user })
      await get().loadUserTier()
    }

    set({ loading: false })

    supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ user: session?.user ?? null })
      if (session?.user) {
        await get().loadUserTier()
      } else {
        set({ userTier: null })
      }
    })
  },

  signIn: async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    await get().loadUserTier()
  },

  signUp: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) throw error

    if (data.user) {
      const { error: tierError } = await (supabase as any)
        .from('user_tiers')
        .insert([{
          user_id: data.user.id,
          tier: 'free',
          monthly_request_limit: 100,
          requests_used_this_month: 0,
        }])
      if (tierError) throw tierError
    }
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    set({ user: null, userTier: null })
  },

  loadUserTier: async () => {
    const { user } = get()
    if (!user) return

    const { data, error } = await (supabase as any)
      .from('user_tiers')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) throw error

    if (data && data !== null) {
      set({
        userTier: {
          id: data.id,
          userId: data.user_id,
          tier: data.tier,
          monthlyRequestLimit: data.monthly_request_limit,
          requestsUsedThisMonth: data.requests_used_this_month,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
          tierUpgradedAt: data.tier_upgraded_at,
        }
      })
    }
  },
}))
