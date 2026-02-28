import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { AIResponse } from '../types/app.types'

interface AIState {
  responses: Array<{
    question: string
    response: AIResponse
    timestamp: string
  }>
  loading: boolean
  askQuestion: (documentId: string, question: string) => Promise<AIResponse>
  clearHistory: () => void
}

export const useAIStore = create<AIState>((set) => ({
  responses: [],
  loading: false,

  askQuestion: async (documentId: string, question: string) => {
    set({ loading: true })

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai_pipeline`
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          documentId,
          question,
        }),
      })

      if (!response.ok) {
        throw new Error('AI request failed')
      }

      const result = await response.json()

      const aiResponse: AIResponse = {
        responseText: result.response_text,
        qualityScore: result.quality_score,
        cacheHit: result.cache_hit,
        responseTime: result.response_time_ms,
        cost: result.cost_usd,
        retryCount: result.retry_count || 0,
      }

      set(state => ({
        responses: [
          ...state.responses,
          {
            question,
            response: aiResponse,
            timestamp: new Date().toISOString(),
          }
        ],
        loading: false
      }))

      return aiResponse
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  clearHistory: () => {
    set({ responses: [] })
  },
}))
