-- Fix award_classroom_coins to add proper authorization checks
CREATE OR REPLACE FUNCTION public.award_classroom_coins(
  p_classroom_id uuid, 
  p_amount integer, 
  p_description text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_id UUID;
  v_transaction_id UUID;
  v_teacher_school_id UUID;
  v_classroom_school_id UUID;
BEGIN
  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;
  
  IF p_amount > 10000 THEN
    RAISE EXCEPTION 'Amount cannot exceed 10000 coins per transaction';
  END IF;
  
  -- Validate description
  IF p_description IS NULL OR LENGTH(TRIM(p_description)) < 3 THEN
    RAISE EXCEPTION 'Description must be at least 3 characters';
  END IF;
  
  IF LENGTH(p_description) > 500 THEN
    RAISE EXCEPTION 'Description cannot exceed 500 characters';
  END IF;

  -- Check if caller is teacher or admin
  IF NOT (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can award classroom coins';
  END IF;

  -- Get teacher's school
  SELECT school_id INTO v_teacher_school_id 
  FROM public.profiles 
  WHERE user_id = auth.uid();

  -- Get classroom's school
  SELECT school_id INTO v_classroom_school_id
  FROM public.classrooms
  WHERE id = p_classroom_id;

  IF v_classroom_school_id IS NULL THEN
    RAISE EXCEPTION 'Classroom not found';
  END IF;

  -- Verify same school
  IF v_teacher_school_id != v_classroom_school_id THEN
    RAISE EXCEPTION 'Cannot award coins to classrooms in other schools';
  END IF;

  -- Get or create classroom wallet
  SELECT id INTO v_wallet_id FROM classroom_wallets WHERE classroom_id = p_classroom_id;
  
  IF v_wallet_id IS NULL THEN
    INSERT INTO classroom_wallets (classroom_id, balance, total_earned)
    VALUES (p_classroom_id, 0, 0)
    RETURNING id INTO v_wallet_id;
  END IF;
  
  -- Update wallet balance
  UPDATE classroom_wallets
  SET 
    balance = balance + p_amount,
    total_earned = total_earned + p_amount,
    updated_at = now()
  WHERE id = v_wallet_id;
  
  -- Create transaction record
  INSERT INTO classroom_transactions (classroom_wallet_id, amount, type, description, awarded_by)
  VALUES (v_wallet_id, p_amount, 'earned', p_description, auth.uid())
  RETURNING id INTO v_transaction_id;
  
  -- Log audit
  PERFORM log_audit('award_classroom_coins', 'classroom_wallet', p_classroom_id, 
    jsonb_build_object('amount', p_amount, 'description', p_description));
  
  RETURN v_transaction_id;
END;
$$;

-- Update is_super_admin function to only include admin@skolecoin.no
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = _user_id
    AND LOWER(email) = 'admin@skolecoin.no'
  )
$$;