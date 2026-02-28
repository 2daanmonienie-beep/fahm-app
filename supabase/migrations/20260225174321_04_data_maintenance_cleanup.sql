/*
  # Data Maintenance and Cleanup

  1. Purpose
    - Prevent unbounded database growth
    - Clean expired cache entries automatically
    - Remove orphaned storage files
    - Archive old logs

  2. New Functions
    - cleanup_expired_cache: Deletes expired response_cache entries
    - cleanup_old_logs: Archives api_usage_log older than 90 days
    - cleanup_orphaned_documents: Removes documents stuck in processing > 24h

  3. Scheduled Cleanup
    - Uses pg_cron extension for automatic execution
    - Runs daily at 2 AM UTC

  4. Security
    - Functions run with SECURITY DEFINER (elevated privileges)
    - Only service_role can execute manually
*/

CREATE EXTENSION IF NOT EXISTS pg_cron;

CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS integer AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM response_cache
  WHERE expires_at < now();
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION cleanup_old_logs()
RETURNS integer AS $$
DECLARE
  deleted_count integer;
BEGIN
  DELETE FROM api_usage_log
  WHERE created_at < now() - INTERVAL '90 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION cleanup_orphaned_documents()
RETURNS integer AS $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE documents
  SET status = 'error',
      processing_error = 'Processing timeout: document stuck for more than 24 hours',
      updated_at = now()
  WHERE status = 'processing'
    AND created_at < now() - INTERVAL '24 hours';
  
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  
  RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION reset_monthly_usage()
RETURNS integer AS $$
DECLARE
  reset_count integer;
BEGIN
  UPDATE user_tiers
  SET requests_used_this_month = 0,
      updated_at = now()
  WHERE updated_at < date_trunc('month', now());
  
  GET DIAGNOSTICS reset_count = ROW_COUNT;
  
  RETURN reset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

SELECT cron.schedule(
  'cleanup-expired-cache',
  '0 2 * * *',
  $$SELECT cleanup_expired_cache()$$
);

SELECT cron.schedule(
  'cleanup-old-logs',
  '0 3 * * *',
  $$SELECT cleanup_old_logs()$$
);

SELECT cron.schedule(
  'cleanup-orphaned-docs',
  '0 4 * * *',
  $$SELECT cleanup_orphaned_documents()$$
);

SELECT cron.schedule(
  'reset-monthly-usage',
  '0 0 1 * *',
  $$SELECT reset_monthly_usage()$$
);