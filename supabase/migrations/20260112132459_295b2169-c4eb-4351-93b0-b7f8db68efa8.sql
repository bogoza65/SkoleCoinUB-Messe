-- ======================================
-- SKOLECOIN COMPLETE BACKEND FIX
-- Audit logs, proper transactions, atomic redeem
-- ======================================

-- 1. Create audit_logs table for complete traceability
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  actor_id UUID NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Audit logs policies - only admins in same school can view
CREATE POLICY "Admins can view audit logs in their school"
ON public.audit_logs FOR SELECT
USING (
  has_role(auth.uid(), 'admin') 
  AND school_id = get_user_school_id(auth.uid())
);

-- Teachers can view their own actions
CREATE POLICY "Teachers can view their own audit logs"
ON public.audit_logs FOR SELECT
USING (
  actor_id = auth.uid()
);

-- 2. Add status column to coin_transactions for pending/approved flow
ALTER TABLE public.coin_transactions 
ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'approved';

-- 3. Create function to log audit entries (security definer)
CREATE OR REPLACE FUNCTION public.log_audit(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id UUID DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_school_id UUID;
  v_audit_id UUID;
BEGIN
  SELECT school_id INTO v_school_id 
  FROM public.profiles 
  WHERE user_id = auth.uid();

  INSERT INTO public.audit_logs (school_id, actor_id, action, entity_type, entity_id, metadata)
  VALUES (v_school_id, auth.uid(), p_action, p_entity_type, p_entity_id, p_metadata)
  RETURNING id INTO v_audit_id;

  RETURN v_audit_id;
END;
$$;

-- 4. Create secure redeem_reward function with atomic operations
CREATE OR REPLACE FUNCTION public.redeem_reward(
  p_reward_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_id UUID;
  v_wallet_id UUID;
  v_student_school_id UUID;
  v_reward_school_id UUID;
  v_reward_cost INTEGER;
  v_reward_stock INTEGER;
  v_reward_name TEXT;
  v_current_balance INTEGER;
  v_request_id UUID;
BEGIN
  -- Get student ID
  v_student_id := auth.uid();

  -- Verify student role
  IF NOT has_role(v_student_id, 'student') THEN
    RAISE EXCEPTION 'Only students can redeem rewards';
  END IF;

  -- Get student's school
  SELECT school_id INTO v_student_school_id 
  FROM public.profiles 
  WHERE user_id = v_student_id;

  -- Get reward details with row lock to prevent race conditions
  SELECT school_id, cost, stock, name 
  INTO v_reward_school_id, v_reward_cost, v_reward_stock, v_reward_name
  FROM public.rewards 
  WHERE id = p_reward_id AND is_active = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Reward not found or not active';
  END IF;

  -- Verify same school
  IF v_student_school_id != v_reward_school_id THEN
    RAISE EXCEPTION 'Cannot redeem rewards from other schools';
  END IF;

  -- Check stock (if limited)
  IF v_reward_stock IS NOT NULL AND v_reward_stock <= 0 THEN
    RAISE EXCEPTION 'Reward is out of stock';
  END IF;

  -- Get wallet with row lock
  SELECT id, balance INTO v_wallet_id, v_current_balance
  FROM public.wallets 
  WHERE user_id = v_student_id
  FOR UPDATE;

  IF v_wallet_id IS NULL THEN
    RAISE EXCEPTION 'Wallet not found';
  END IF;

  -- Check sufficient balance
  IF v_current_balance < v_reward_cost THEN
    RAISE EXCEPTION 'Insufficient balance. Need % coins, have %', v_reward_cost, v_current_balance;
  END IF;

  -- Check for duplicate pending requests for same reward
  IF EXISTS (
    SELECT 1 FROM public.redemption_requests 
    WHERE student_id = v_student_id 
    AND reward_id = p_reward_id 
    AND status = 'pending'
  ) THEN
    RAISE EXCEPTION 'You already have a pending request for this reward';
  END IF;

  -- Create redemption request (pending status - coins held until approval)
  INSERT INTO public.redemption_requests (student_id, reward_id, status)
  VALUES (v_student_id, p_reward_id, 'pending')
  RETURNING id INTO v_request_id;

  -- Log audit
  PERFORM public.log_audit(
    'redeem_request',
    'redemption_request',
    v_request_id,
    jsonb_build_object(
      'reward_id', p_reward_id,
      'reward_name', v_reward_name,
      'cost', v_reward_cost
    )
  );

  RETURN v_request_id;
END;
$$;

-- 5. Create function to approve redemption (teacher/admin)
CREATE OR REPLACE FUNCTION public.approve_redemption(
  p_request_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request RECORD;
  v_reward RECORD;
  v_wallet_id UUID;
  v_current_balance INTEGER;
  v_teacher_school_id UUID;
  v_student_school_id UUID;
  v_transaction_id UUID;
BEGIN
  -- Verify teacher/admin role
  IF NOT (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can approve redemptions';
  END IF;

  -- Get teacher's school
  SELECT school_id INTO v_teacher_school_id 
  FROM public.profiles 
  WHERE user_id = auth.uid();

  -- Get request with lock
  SELECT * INTO v_request
  FROM public.redemption_requests 
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Request not found';
  END IF;

  IF v_request.status != 'pending' THEN
    RAISE EXCEPTION 'Request already processed';
  END IF;

  -- Get student's school
  SELECT school_id INTO v_student_school_id 
  FROM public.profiles 
  WHERE user_id = v_request.student_id;

  -- Verify same school
  IF v_teacher_school_id != v_student_school_id THEN
    RAISE EXCEPTION 'Cannot approve requests from other schools';
  END IF;

  -- Get reward with lock
  SELECT * INTO v_reward
  FROM public.rewards 
  WHERE id = v_request.reward_id
  FOR UPDATE;

  -- Check stock again
  IF v_reward.stock IS NOT NULL AND v_reward.stock <= 0 THEN
    RAISE EXCEPTION 'Reward is out of stock';
  END IF;

  -- Get wallet with lock
  SELECT id, balance INTO v_wallet_id, v_current_balance
  FROM public.wallets 
  WHERE user_id = v_request.student_id
  FOR UPDATE;

  -- Verify balance again (may have changed)
  IF v_current_balance < v_reward.cost THEN
    RAISE EXCEPTION 'Student no longer has sufficient balance';
  END IF;

  -- Deduct coins atomically
  UPDATE public.wallets
  SET balance = balance - v_reward.cost,
      total_spent = total_spent + v_reward.cost,
      updated_at = now()
  WHERE id = v_wallet_id
  AND balance >= v_reward.cost;  -- Double check

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Failed to deduct coins - insufficient balance';
  END IF;

  -- Reduce stock if limited
  IF v_reward.stock IS NOT NULL THEN
    UPDATE public.rewards
    SET stock = stock - 1
    WHERE id = v_request.reward_id
    AND stock > 0;
  END IF;

  -- Create debit transaction
  INSERT INTO public.coin_transactions (wallet_id, amount, type, description, category, awarded_by, status)
  VALUES (v_wallet_id, -v_reward.cost, 'spent', 'Innløsning: ' || v_reward.name, 'redemption', auth.uid(), 'approved')
  RETURNING id INTO v_transaction_id;

  -- Update request status
  UPDATE public.redemption_requests
  SET status = 'approved',
      reviewed_by = auth.uid(),
      reviewed_at = now()
  WHERE id = p_request_id;

  -- Log audit
  PERFORM public.log_audit(
    'redemption_approved',
    'redemption_request',
    p_request_id,
    jsonb_build_object(
      'reward_id', v_request.reward_id,
      'reward_name', v_reward.name,
      'cost', v_reward.cost,
      'student_id', v_request.student_id
    )
  );

  RETURN TRUE;
END;
$$;

-- 6. Create function to reject redemption
CREATE OR REPLACE FUNCTION public.reject_redemption(
  p_request_id UUID,
  p_notes TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_request RECORD;
  v_teacher_school_id UUID;
  v_student_school_id UUID;
BEGIN
  -- Verify teacher/admin role
  IF NOT (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can reject redemptions';
  END IF;

  -- Get teacher's school
  SELECT school_id INTO v_teacher_school_id 
  FROM public.profiles 
  WHERE user_id = auth.uid();

  -- Get request
  SELECT * INTO v_request
  FROM public.redemption_requests 
  WHERE id = p_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Request not found';
  END IF;

  IF v_request.status != 'pending' THEN
    RAISE EXCEPTION 'Request already processed';
  END IF;

  -- Get student's school
  SELECT school_id INTO v_student_school_id 
  FROM public.profiles 
  WHERE user_id = v_request.student_id;

  -- Verify same school
  IF v_teacher_school_id != v_student_school_id THEN
    RAISE EXCEPTION 'Cannot reject requests from other schools';
  END IF;

  -- Update request status
  UPDATE public.redemption_requests
  SET status = 'rejected',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      notes = p_notes
  WHERE id = p_request_id;

  -- Log audit
  PERFORM public.log_audit(
    'redemption_rejected',
    'redemption_request',
    p_request_id,
    jsonb_build_object(
      'reward_id', v_request.reward_id,
      'student_id', v_request.student_id,
      'notes', p_notes
    )
  );

  RETURN TRUE;
END;
$$;

-- 7. Update award_coins to include audit logging
CREATE OR REPLACE FUNCTION public.award_coins(
  p_student_id UUID, 
  p_amount INTEGER, 
  p_description TEXT, 
  p_category TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_id UUID;
  v_transaction_id UUID;
  v_teacher_school_id UUID;
  v_student_school_id UUID;
BEGIN
  -- Validate amount
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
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
$$;

-- 8. Create admin reversal function
CREATE OR REPLACE FUNCTION public.reverse_transaction(
  p_transaction_id UUID,
  p_reason TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_transaction RECORD;
  v_wallet RECORD;
  v_new_transaction_id UUID;
  v_admin_school_id UUID;
  v_student_school_id UUID;
BEGIN
  -- Only admins can reverse
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can reverse transactions';
  END IF;

  -- Get admin's school
  SELECT school_id INTO v_admin_school_id 
  FROM public.profiles 
  WHERE user_id = auth.uid();

  -- Get original transaction
  SELECT ct.*, w.user_id as wallet_user_id
  INTO v_transaction
  FROM public.coin_transactions ct
  JOIN public.wallets w ON w.id = ct.wallet_id
  WHERE ct.id = p_transaction_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaction not found';
  END IF;

  -- Get student's school
  SELECT school_id INTO v_student_school_id 
  FROM public.profiles 
  WHERE user_id = v_transaction.wallet_user_id;

  -- Verify same school
  IF v_admin_school_id != v_student_school_id THEN
    RAISE EXCEPTION 'Cannot reverse transactions from other schools';
  END IF;

  -- Create reversal transaction (opposite amount)
  INSERT INTO public.coin_transactions (wallet_id, amount, type, description, category, awarded_by, status)
  VALUES (
    v_transaction.wallet_id, 
    -v_transaction.amount, 
    'reversal', 
    'Reversering: ' || p_reason,
    'admin_reversal',
    auth.uid(),
    'approved'
  )
  RETURNING id INTO v_new_transaction_id;

  -- Update wallet balance
  UPDATE public.wallets
  SET balance = balance - v_transaction.amount,
      updated_at = now()
  WHERE id = v_transaction.wallet_id;

  -- Log audit
  PERFORM public.log_audit(
    'transaction_reversed',
    'coin_transaction',
    v_new_transaction_id,
    jsonb_build_object(
      'original_transaction_id', p_transaction_id,
      'original_amount', v_transaction.amount,
      'reason', p_reason
    )
  );

  RETURN v_new_transaction_id;
END;
$$;

-- 9. Add constraint to prevent negative balance (as a check, not sole enforcement)
ALTER TABLE public.wallets 
ADD CONSTRAINT wallets_balance_non_negative CHECK (balance >= 0);

-- 10. Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_school_id ON public.audit_logs(school_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id ON public.audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_coin_transactions_status ON public.coin_transactions(status);
CREATE INDEX IF NOT EXISTS idx_redemption_requests_status ON public.redemption_requests(status);