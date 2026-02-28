import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { CacheMetrics } from '../types/app.types'

interface MetricsState {
  metrics: CacheMetrics | null
  loading: boolean
  loadMetrics: () => Promise<void>
}

export const useMetricsStore = create<MetricsState>((set) => ({
  metrics: null,
  loading: false,

  loadMetrics: async () => {
    set({ loading: true })

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      set({ loading: false })
      return
    }

    const { data, error } = await supabase
      .from('cache_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error

    if (data) {
      const metrics = data as any
      const cacheHitRate = metrics.total_requests > 0
        ? ((metrics.cache_hits + metrics.similarity_hits) / metrics.total_requests) * 100
        : 0

      set({
        metrics: {
          totalRequests: metrics.total_requests,
          cacheHits: metrics.cache_hits,
          similarityHits: metrics.similarity_hits,
          cacheMisses: metrics.cache_misses,
          totalApiCalls: metrics.total_api_calls,
          totalCost: Number(metrics.total_cost_usd),
          avoidedCost: Number(metrics.avoided_cost_usd),
          cacheHitRate,
        },
        loading: false
      })
    } else {
      set({
        metrics: {
          totalRequests: 0,
          cacheHits: 0,
          similarityHits: 0,
          cacheMisses: 0,
          totalApiCalls: 0,
          totalCost: 0,
          avoidedCost: 0,
          cacheHitRate: 0,
        },
        loading: false
      })
    }
  },
}))
