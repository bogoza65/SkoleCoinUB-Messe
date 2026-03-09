CREATE OR REPLACE FUNCTION public.reset_classroom_coins(p_classroom_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_student_ids UUID[];
  v_school_id UUID;
  v_caller_school_id UUID;
  v_classroom_wallet_id UUID;
  v_user_wallet_ids UUID[];
BEGIN
  -- Verify admin role
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Bare administratorer kan nullstille coins';
  END IF;

  -- Get caller school
  SELECT school_id INTO v_caller_school_id FROM profiles WHERE user_id = auth.uid();
  
  -- Get classroom school
  SELECT school_id INTO v_school_id FROM classrooms WHERE id = p_classroom_id;
  
  IF v_school_id != v_caller_school_id THEN
    RAISE EXCEPTION 'Du kan bare nullstille klasser på din egen skole';
  END IF;

  -- Get students in class
  SELECT ARRAY_AGG(student_id) INTO v_student_ids
  FROM classroom_students WHERE classroom_id = p_classroom_id;

  -- 1. Reset classroom wallet
  SELECT id INTO v_classroom_wallet_id FROM classroom_wallets WHERE classroom_id = p_classroom_id;
  
  IF v_classroom_wallet_id IS NOT NULL THEN
    DELETE FROM classroom_transactions WHERE classroom_wallet_id = v_classroom_wallet_id;
    UPDATE classroom_wallets SET balance = 0, total_earned = 0, total_spent = 0 WHERE id = v_classroom_wallet_id;
  END IF;

  -- 2. Reset student wallets
  IF v_student_ids IS NOT NULL AND array_length(v_student_ids, 1) > 0 THEN
    SELECT ARRAY_AGG(id) INTO v_user_wallet_ids
    FROM wallets
    WHERE user_id = ANY(v_student_ids);
    
    IF v_user_wallet_ids IS NOT NULL AND array_length(v_user_wallet_ids, 1) > 0 THEN
      DELETE FROM coin_transactions WHERE wallet_id = ANY(v_user_wallet_ids);
    END IF;
    
    UPDATE wallets SET balance = 0, total_earned = 0, total_spent = 0 WHERE user_id = ANY(v_student_ids);
    
    -- Delete redemption requests for these students
    DELETE FROM redemption_requests WHERE student_id = ANY(v_student_ids);
  END IF;

  PERFORM log_audit('reset_classroom_coins', 'classroom', p_classroom_id, '{}'::jsonb);

  RETURN TRUE;
END;
$function$;