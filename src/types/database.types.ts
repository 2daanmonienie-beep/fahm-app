export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      user_tiers: {
        Row: {
          id: string
          user_id: string
          tier: 'free' | 'premium'
          monthly_request_limit: number
          requests_used_this_month: number
          created_at: string
          updated_at: string
          tier_upgraded_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          tier?: 'free' | 'premium'
          monthly_request_limit?: number
          requests_used_this_month?: number
          created_at?: string
          updated_at?: string
          tier_upgraded_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          tier?: 'free' | 'premium'
          monthly_request_limit?: number
          requests_used_this_month?: number
          created_at?: string
          updated_at?: string
          tier_upgraded_at?: string | null
        }
      }
      documents: {
        Row: {
          id: string
          user_id: string
          filename: string
          file_path: string
          file_size: number | null
          file_type: string | null
          extracted_text: string | null
          text_length: number | null
          language_detected: string | null
          status: 'processing' | 'ready' | 'error'
          processing_error: string | null
          document_hash: string | null
          created_at: string
          processed_at: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          filename: string
          file_path: string
          file_size?: number | null
          file_type?: string | null
          extracted_text?: string | null
          text_length?: number | null
          language_detected?: string | null
          status?: 'processing' | 'ready' | 'error'
          processing_error?: string | null
          document_hash?: string | null
          created_at?: string
          processed_at?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          filename?: string
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          extracted_text?: string | null
          text_length?: number | null
          language_detected?: string | null
          status?: 'processing' | 'ready' | 'error'
          processing_error?: string | null
          document_hash?: string | null
          created_at?: string
          processed_at?: string | null
          updated_at?: string
        }
      }
      response_cache: {
        Row: {
          id: string
          cache_key: string
          document_hash: string
          question_hash: string
          response_text: string
          response_language: string
          quality_score: number
          tier_used: 'free' | 'premium'
          created_at: string
          expires_at: string
          last_accessed_at: string
          hit_count: number
          api_calls_used: number
          total_cost_usd: number
          embedding_json: Json | null
          user_id: string | null
          document_id: string | null
        }
        Insert: {
          id?: string
          cache_key: string
          document_hash: string
          question_hash: string
          response_text: string
          response_language: string
          quality_score?: number
          tier_used: 'free' | 'premium'
          created_at?: string
          expires_at: string
          last_accessed_at?: string
          hit_count?: number
          api_calls_used?: number
          total_cost_usd?: number
          embedding_json?: Json | null
          user_id?: string | null
          document_id?: string | null
        }
        Update: {
          id?: string
          cache_key?: string
          document_hash?: string
          question_hash?: string
          response_text?: string
          response_language?: string
          quality_score?: number
          tier_used?: 'free' | 'premium'
          created_at?: string
          expires_at?: string
          last_accessed_at?: string
          hit_count?: number
          api_calls_used?: number
          total_cost_usd?: number
          embedding_json?: Json | null
          user_id?: string | null
          document_id?: string | null
        }
      }
      cache_metrics: {
        Row: {
          id: string
          user_id: string
          metric_date: string
          metric_hour: number | null
          total_requests: number
          cache_hits: number
          similarity_hits: number
          cache_misses: number
          total_api_calls: number
          total_cost_usd: number
          avoided_cost_usd: number
          avg_response_time_ms: number | null
          max_response_time_ms: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          metric_date?: string
          metric_hour?: number | null
          total_requests?: number
          cache_hits?: number
          similarity_hits?: number
          cache_misses?: number
          total_api_calls?: number
          total_cost_usd?: number
          avoided_cost_usd?: number
          avg_response_time_ms?: number | null
          max_response_time_ms?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          metric_date?: string
          metric_hour?: number | null
          total_requests?: number
          cache_hits?: number
          similarity_hits?: number
          cache_misses?: number
          total_api_calls?: number
          total_cost_usd?: number
          avoided_cost_usd?: number
          avg_response_time_ms?: number | null
          max_response_time_ms?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      api_usage_log: {
        Row: {
          id: string
          user_id: string
          api_endpoint: string
          request_type: string
          model_used: string
          temperature: number | null
          status: string
          quality_score: number | null
          response_time_ms: number | null
          input_tokens: number | null
          output_tokens: number | null
          cost_usd: number | null
          cache_hit: boolean
          retry_count: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          api_endpoint: string
          request_type: string
          model_used?: string
          temperature?: number | null
          status: string
          quality_score?: number | null
          response_time_ms?: number | null
          input_tokens?: number | null
          output_tokens?: number | null
          cost_usd?: number | null
          cache_hit?: boolean
          retry_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          api_endpoint?: string
          request_type?: string
          model_used?: string
          temperature?: number | null
          status?: string
          quality_score?: number | null
          response_time_ms?: number | null
          input_tokens?: number | null
          output_tokens?: number | null
          cost_usd?: number | null
          cache_hit?: boolean
          retry_count?: number
          created_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          university: string | null
          faculty: string | null
          referral_code: string
          last_login: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          university?: string | null
          faculty?: string | null
          referral_code: string
          last_login?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          university?: string | null
          faculty?: string | null
          referral_code?: string
          last_login?: string
          created_at?: string
          updated_at?: string
        }
      }
      user_referrals: {
        Row: {
          id: string
          referrer_id: string | null
          referee_id: string | null
          referral_code: string
          status: 'pending' | 'completed' | 'rewarded'
          reward_type: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          referrer_id?: string | null
          referee_id?: string | null
          referral_code: string
          status?: 'pending' | 'completed' | 'rewarded'
          reward_type?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          referrer_id?: string | null
          referee_id?: string | null
          referral_code?: string
          status?: 'pending' | 'completed' | 'rewarded'
          reward_type?: string | null
          completed_at?: string | null
          created_at?: string
        }
      }
      referral_rewards: {
        Row: {
          id: string
          user_id: string
          reward_type: string
          quantity: number
          expires_at: string | null
          redeemed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          reward_type: string
          quantity?: number
          expires_at?: string | null
          redeemed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          reward_type?: string
          quantity?: number
          expires_at?: string | null
          redeemed?: boolean
          created_at?: string
        }
      }
      ambassadors: {
        Row: {
          id: string
          user_id: string
          university: string
          faculty: string | null
          student_id: string | null
          status: 'pending' | 'active' | 'inactive'
          total_referrals: number
          commission_earned: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          university: string
          faculty?: string | null
          student_id?: string | null
          status?: 'pending' | 'active' | 'inactive'
          total_referrals?: number
          commission_earned?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          university?: string
          faculty?: string | null
          student_id?: string | null
          status?: 'pending' | 'active' | 'inactive'
          total_referrals?: number
          commission_earned?: number
          created_at?: string
          updated_at?: string
        }
      }
      viral_shares: {
        Row: {
          id: string
          user_id: string
          share_type: 'whatsapp' | 'instagram' | 'tiktok' | 'facebook' | 'other' | null
          share_url: string | null
          clicks: number
          conversions: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          share_type?: 'whatsapp' | 'instagram' | 'tiktok' | 'facebook' | 'other' | null
          share_url?: string | null
          clicks?: number
          conversions?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          share_type?: 'whatsapp' | 'instagram' | 'tiktok' | 'facebook' | 'other' | null
          share_url?: string | null
          clicks?: number
          conversions?: number
          created_at?: string
        }
      }
      university_stats: {
        Row: {
          id: string
          university: string
          total_users: number
          active_users: number
          ranking: number | null
          updated_at: string
        }
        Insert: {
          id?: string
          university: string
          total_users?: number
          active_users?: number
          ranking?: number | null
          updated_at?: string
        }
        Update: {
          id?: string
          university?: string
          total_users?: number
          active_users?: number
          ranking?: number | null
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
