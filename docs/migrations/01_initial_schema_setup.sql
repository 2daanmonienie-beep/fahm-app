/*
  # Initial Schema Setup for FAHM AI

  ## New Tables

  ### user_tiers
  - id (uuid, primary key)
  - user_id (uuid, foreign key to auth.users)
  - tier (free/premium)
  - monthly_request_limit (integer)
  - requests_used_this_month (integer)
  - created_at, updated_at, tier_upgraded_at (timestamptz)

  ### documents
  - id (uuid, primary key)
  - user_id (uuid, foreign key to auth.users)
  - filename, file_path, file_size, file_type
  - extracted_text, text_length, language_detected
  - status (processing/ready/error)
  - processing_error, document_hash (SHA256, unique)
  - created_at, processed_at, updated_at (timestamptz)

  ### response_cache
  - id (uuid, primary key)
  - cache_key (document_hash:question_hash, unique)
  - document_hash, question_hash
  - response_text, response_language, quality_score
  - tier_used (free/premium)
  - created_at, expires_at, last_accessed_at (timestamptz)
  - hit_count, api_calls_used, total_cost_usd
  - embedding_json (jsonb for similarity matching)
  - user_id, document_id (foreign keys)

  ### cache_metrics
  - id (uuid, primary key)
  - user_id (uuid, foreign key to auth.users)
  - metric_date (date), metric_hour (0-23)
  - total_requests, cache_hits, similarity_hits, cache_misses
  - total_api_calls, total_cost_usd, avoided_cost_usd
  - avg_response_time_ms, max_response_time_ms
  - created_at, updated_at (timestamptz)

  ### api_usage_log
  - id (uuid, primary key)
  - user_id (uuid, foreign key to auth.users)
  - api_endpoint, request_type, model_used, temperature
  - status, quality_score, response_time_ms
  - input_tokens, output_tokens, cost_usd
  - cache_hit (boolean), retry_count
  - created_at (timestamptz)

  ### user_sessions
  - id (uuid, primary key)
  - user_id (uuid, foreign key to auth.users)
  - session_start, session_end (timestamptz)
  - user_agent, ip_address
  - requests_in_session, total_response_time_ms
  - created_at (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Service role has full access for cache/metrics management
*/

CREATE TABLE IF NOT EXISTS user_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium')),
  monthly_request_limit integer NOT NULL DEFAULT 50,
  requests_used_this_month integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  tier_upgraded_at timestamptz
);

ALTER TABLE user_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tier"
  ON user_tiers FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own tier usage"
  ON user_tiers FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_user_tiers_user_id ON user_tiers(user_id);

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  filename text NOT NULL,
  file_path text NOT NULL,
  file_size bigint,
  file_type text,
  extracted_text text,
  text_length integer,
  language_detected text,
  status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error')),
  processing_error text,
  document_hash text UNIQUE,
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own documents"
  ON documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own documents"
  ON documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_hash ON documents(document_hash) WHERE document_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);

CREATE TABLE IF NOT EXISTS response_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key text UNIQUE NOT NULL,
  document_hash text NOT NULL,
  question_hash text NOT NULL,
  response_text text NOT NULL,
  response_language text NOT NULL,
  quality_score numeric DEFAULT 0,
  tier_used text NOT NULL CHECK (tier_used IN ('free', 'premium')),
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  last_accessed_at timestamptz DEFAULT now(),
  hit_count integer DEFAULT 0,
  api_calls_used integer DEFAULT 1,
  total_cost_usd numeric DEFAULT 0,
  embedding_json jsonb,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid REFERENCES documents(id) ON DELETE CASCADE
);

ALTER TABLE response_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can manage cache"
  ON response_cache FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can view own cache entries"
  ON response_cache FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_cache_key ON response_cache(cache_key);
CREATE INDEX IF NOT EXISTS idx_cache_document_hash ON response_cache(document_hash);
CREATE INDEX IF NOT EXISTS idx_cache_expires ON response_cache(expires_at);
CREATE INDEX IF NOT EXISTS idx_cache_user_id ON response_cache(user_id);

CREATE TABLE IF NOT EXISTS cache_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  metric_date date DEFAULT CURRENT_DATE,
  metric_hour integer CHECK (metric_hour >= 0 AND metric_hour <= 23),
  total_requests integer DEFAULT 0,
  cache_hits integer DEFAULT 0,
  similarity_hits integer DEFAULT 0,
  cache_misses integer DEFAULT 0,
  total_api_calls integer DEFAULT 0,
  total_cost_usd numeric DEFAULT 0,
  avoided_cost_usd numeric DEFAULT 0,
  avg_response_time_ms integer,
  max_response_time_ms integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE cache_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own metrics"
  ON cache_metrics FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage metrics"
  ON cache_metrics FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_metrics_user_date ON cache_metrics(user_id, metric_date);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON cache_metrics(metric_date);

CREATE TABLE IF NOT EXISTS api_usage_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  api_endpoint text NOT NULL,
  request_type text NOT NULL,
  model_used text DEFAULT 'gpt-4-turbo',
  temperature numeric,
  status text NOT NULL,
  quality_score numeric,
  response_time_ms integer,
  input_tokens integer,
  output_tokens integer,
  cost_usd numeric,
  cache_hit boolean DEFAULT false,
  retry_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE api_usage_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs"
  ON api_usage_log FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert logs"
  ON api_usage_log FOR INSERT
  TO service_role
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_logs_user_id ON api_usage_log(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_created ON api_usage_log(created_at);
CREATE INDEX IF NOT EXISTS idx_logs_cache_hit ON api_usage_log(cache_hit);

CREATE TABLE IF NOT EXISTS user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  session_start timestamptz DEFAULT now(),
  session_end timestamptz,
  user_agent text,
  ip_address text,
  requests_in_session integer DEFAULT 0,
  total_response_time_ms integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON user_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_start ON user_sessions(session_start);
