-- Create a SECURITY DEFINER function for super-admins to reset schools
-- This bypasses RLS since super-admins need cross-school access

CREATE OR REPLACE FUNCTION public.reset_school_data(p_school_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_classroom_ids UUID[];
  v_user_ids UUID[];
  v_classroom_wallet_ids UUID[];
  v_user_wallet_ids UUID[];
BEGIN
  -- Verify super-admin status
  IF NOT is_super_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Only super-admins can reset school data';
  END IF;

  -- Get all classrooms for this school
  SELECT ARRAY_AGG(id) INTO v_classroom_ids
  FROM classrooms
  WHERE school_id = p_school_id;

  -- Get all users in this school
  SELECT ARRAY_AGG(user_id) INTO v_user_ids
  FROM profiles
  WHERE school_id = p_school_id;

  -- Delete in order (respecting foreign keys)
  
  -- 1. Delete classroom redemptions
  IF v_classroom_ids IS NOT NULL AND array_length(v_classroom_ids, 1) > 0 THEN
    DELETE FROM classroom_redemptions WHERE classroom_id = ANY(v_classroom_ids);
  END IF;

  -- 2. Get classroom wallet IDs and delete transactions
  IF v_classroom_ids IS NOT NULL AND array_length(v_classroom_ids, 1) > 0 THEN
    SELECT ARRAY_AGG(id) INTO v_classroom_wallet_ids
    FROM classroom_wallets
    WHERE classroom_id = ANY(v_classroom_ids);
    
    IF v_classroom_wallet_ids IS NOT NULL AND array_length(v_classroom_wallet_ids, 1) > 0 THEN
      DELETE FROM classroom_transactions WHERE classroom_wallet_id = ANY(v_classroom_wallet_ids);
    END IF;
    
    -- Reset classroom wallets
    UPDATE classroom_wallets
    SET balance = 0, total_earned = 0, total_spent = 0
    WHERE classroom_id = ANY(v_classroom_ids);
  END IF;

  -- 3. Delete classroom rewards
  IF v_classroom_ids IS NOT NULL AND array_length(v_classroom_ids, 1) > 0 THEN
    DELETE FROM classroom_rewards WHERE classroom_id = ANY(v_classroom_ids);
  END IF;

  -- 4. Delete assignments
  IF v_classroom_ids IS NOT NULL AND array_length(v_classroom_ids, 1) > 0 THEN
    DELETE FROM assignments WHERE classroom_id = ANY(v_classroom_ids);
  END IF;

  -- 5. Delete calendar events
  DELETE FROM calendar_events WHERE school_id = p_school_id;

  -- 6. Delete redemption requests for school users
  IF v_user_ids IS NOT NULL AND array_length(v_user_ids, 1) > 0 THEN
    DELETE FROM redemption_requests WHERE student_id = ANY(v_user_ids);
  END IF;

  -- 7. Get user wallet IDs and delete transactions
  IF v_user_ids IS NOT NULL AND array_length(v_user_ids, 1) > 0 THEN
    SELECT ARRAY_AGG(id) INTO v_user_wallet_ids
    FROM wallets
    WHERE user_id = ANY(v_user_ids);
    
    IF v_user_wallet_ids IS NOT NULL AND array_length(v_user_wallet_ids, 1) > 0 THEN
      DELETE FROM coin_transactions WHERE wallet_id = ANY(v_user_wallet_ids);
    END IF;
    
    -- Reset user wallets
    UPDATE wallets
    SET balance = 0, total_earned = 0, total_spent = 0
    WHERE user_id = ANY(v_user_ids);
  END IF;

  -- 8. Delete notifications
  IF v_user_ids IS NOT NULL AND array_length(v_user_ids, 1) > 0 THEN
    DELETE FROM notifications WHERE user_id = ANY(v_user_ids);
  END IF;

  -- 9. Delete audit logs for this school
  DELETE FROM audit_logs WHERE school_id = p_school_id;

  RETURN TRUE;
END;
$$;