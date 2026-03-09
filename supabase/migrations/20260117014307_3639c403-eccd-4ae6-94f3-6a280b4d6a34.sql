-- Add comprehensive input validation to award_coins function
CREATE OR REPLACE FUNCTION public.award_coins(p_student_id uuid, p_amount integer, p_description text, p_category text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_wallet_id UUID;
  v_transaction_id UUID;
  v_teacher_school_id UUID;
  v_student_school_id UUID;
  v_valid_categories TEXT[] := ARRAY['homework', 'behavior', 'participation', 'helping', 'achievement', 'casino', 'other'];
BEGIN
  -- Validate amount range (positive and reasonable upper bound)
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;
  
  IF p_amount > 1000 THEN
    RAISE EXCEPTION 'Amount cannot exceed 1000 coins per transaction';
  END IF;
  
  -- Validate description (required and length limits)
  IF p_description IS NULL OR LENGTH(TRIM(p_description)) < 3 THEN
    RAISE EXCEPTION 'Description must be at least 3 characters';
  END IF;
  
  IF LENGTH(p_description) > 500 THEN
    RAISE EXCEPTION 'Description cannot exceed 500 characters';
  END IF;
  
  -- Validate category if provided (must be from allowed list)
  IF p_category IS NOT NULL AND NOT (p_category = ANY(v_valid_categories)) THEN
    RAISE EXCEPTION 'Invalid category value';
  END IF;

  -- Check if caller is teacher or admin
  IF NOT (public.has_role(auth.uid(), 'teacher') OR public.has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can award coins';
  END IF;

  -- Get school IDs
  SELECT school_id INTO v_teacher_school_id FROM public.profiles WHERE user_id = auth.uid();
  SELECT school_id INTO v_student_school_id FROM public.profiles WHERE user_id = p_student_id;

  -- Verify student role
  IF NOT public.has_role(p_student_id, 'student') THEN
    RAISE EXCEPTION 'Can only award coins to students';
  END IF;

  -- Check same school
  IF v_teacher_school_id IS NULL OR v_student_school_id IS NULL THEN
    RAISE EXCEPTION 'School not found for user';
  END IF;

  IF v_teacher_school_id != v_student_school_id THEN
    RAISE EXCEPTION 'Can only award coins to students in your school';
  END IF;

  -- Get or create wallet with lock
  SELECT id INTO v_wallet_id FROM public.wallets WHERE user_id = p_student_id FOR UPDATE;
  
  IF v_wallet_id IS NULL THEN
    INSERT INTO public.wallets (user_id, balance, total_earned)
    VALUES (p_student_id, p_amount, p_amount)
    RETURNING id INTO v_wallet_id;
  ELSE
    UPDATE public.wallets
    SET balance = balance + p_amount,
        total_earned = total_earned + p_amount,
        updated_at = now()
    WHERE id = v_wallet_id;
  END IF;

  -- Create transaction with approved status
  INSERT INTO public.coin_transactions (wallet_id, amount, type, description, category, awarded_by, status)
  VALUES (v_wallet_id, p_amount, 'earned', p_description, p_category, auth.uid(), 'approved')
  RETURNING id INTO v_transaction_id;

  -- Log audit
  PERFORM public.log_audit(
    'coins_awarded',
    'coin_transaction',
    v_transaction_id,
    jsonb_build_object(
      'student_id', p_student_id,
      'amount', p_amount,
      'description', p_description,
      'category', p_category
    )
  );

  RETURN v_transaction_id;
END;
$function$;