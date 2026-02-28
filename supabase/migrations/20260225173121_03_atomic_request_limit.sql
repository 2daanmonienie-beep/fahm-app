/*
  # Atomic Request Limit Enforcement

  1. Changes
    - Replace increment_request_usage function with atomic check-and-increment
    - Prevents race condition where multiple concurrent requests bypass limit
    - Returns boolean indicating if increment succeeded
    - Uses row-level locking to ensure atomicity

  2. Security
    - SECURITY DEFINER ensures function runs with schema owner privileges
    - Only increments if under limit
    - Atomic operation prevents concurrent request bypass
*/

CREATE OR REPLACE FUNCTION increment_request_usage_atomic(p_user_id uuid)
RETURNS boolean AS $$
DECLARE
  v_current_usage integer;
  v_limit integer;
BEGIN
  -- Lock the row for update to prevent race conditions
  SELECT requests_used_this_month, monthly_request_limit
  INTO v_current_usage, v_limit
  FROM user_tiers
  WHERE user_id = p_user_id
  FOR UPDATE;
  
  -- Check if under limit
  IF v_current_usage >= v_limit THEN
    RETURN false;
  END IF;
  
  -- Increment atomically
  UPDATE user_tiers
  SET requests_used_this_month = requests_used_this_month + 1,
      updated_at = now()
  WHERE user_id = p_user_id;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;