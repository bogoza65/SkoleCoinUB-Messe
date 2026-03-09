-- Create classroom_rewards table for teacher-defined class rewards
CREATE TABLE public.classroom_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  cost INTEGER NOT NULL CHECK (cost > 0),
  stock INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.classroom_rewards ENABLE ROW LEVEL SECURITY;

-- RLS policies for classroom_rewards
CREATE POLICY "Teachers can view classroom rewards in their school"
ON public.classroom_rewards
FOR SELECT
USING (
  classroom_id IN (
    SELECT id FROM public.classrooms WHERE school_id = get_user_school_id(auth.uid())
  )
);

CREATE POLICY "Teachers can create classroom rewards for their classes"
ON public.classroom_rewards
FOR INSERT
WITH CHECK (
  (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
  AND classroom_id IN (
    SELECT id FROM public.classrooms WHERE school_id = get_user_school_id(auth.uid())
  )
);

CREATE POLICY "Teachers can update their own classroom rewards"
ON public.classroom_rewards
FOR UPDATE
USING (
  (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
  AND created_by = auth.uid()
);

CREATE POLICY "Teachers can delete their own classroom rewards"
ON public.classroom_rewards
FOR DELETE
USING (
  (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
  AND created_by = auth.uid()
);

-- Function to redeem a classroom reward (from classroom treasury)
CREATE OR REPLACE FUNCTION public.redeem_classroom_class_reward(p_classroom_id UUID, p_reward_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_wallet_id UUID;
  v_current_balance INTEGER;
  v_reward RECORD;
  v_teacher_school_id UUID;
  v_classroom_school_id UUID;
  v_redemption_id UUID;
BEGIN
  -- Verify teacher/admin role
  IF NOT (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) THEN
    RAISE EXCEPTION 'Only teachers and admins can redeem classroom rewards';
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
    RAISE EXCEPTION 'Cannot redeem rewards for classrooms in other schools';
  END IF;

  -- Get classroom reward with lock
  SELECT * INTO v_reward
  FROM public.classroom_rewards
  WHERE id = p_reward_id AND is_active = true AND classroom_id = p_classroom_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Classroom reward not found or not active';
  END IF;

  -- Check stock if limited
  IF v_reward.stock IS NOT NULL AND v_reward.stock <= 0 THEN
    RAISE EXCEPTION 'Reward is out of stock';
  END IF;

  -- Get classroom wallet with lock
  SELECT id, balance INTO v_wallet_id, v_current_balance
  FROM public.classroom_wallets
  WHERE classroom_id = p_classroom_id
  FOR UPDATE;

  IF v_wallet_id IS NULL THEN
    RAISE EXCEPTION 'Classroom wallet not found';
  END IF;

  -- Check sufficient balance
  IF v_current_balance < v_reward.cost THEN
    RAISE EXCEPTION 'Insufficient balance. Need % coins, have %', v_reward.cost, v_current_balance;
  END IF;

  -- Deduct coins from classroom wallet
  UPDATE public.classroom_wallets
  SET 
    balance = balance - v_reward.cost,
    total_spent = total_spent + v_reward.cost,
    updated_at = now()
  WHERE id = v_wallet_id;

  -- Reduce stock if limited
  IF v_reward.stock IS NOT NULL THEN
    UPDATE public.classroom_rewards
    SET stock = stock - 1
    WHERE id = p_reward_id
    AND stock > 0;
  END IF;

  -- Create classroom transaction
  INSERT INTO public.classroom_transactions (classroom_wallet_id, amount, type, description, awarded_by)
  VALUES (v_wallet_id, -v_reward.cost, 'spent', 'Klassebelønning: ' || v_reward.name, auth.uid());

  -- Create classroom redemption record
  INSERT INTO public.classroom_redemptions (classroom_id, reward_id, redeemed_by, cost)
  VALUES (p_classroom_id, NULL, auth.uid(), v_reward.cost)
  RETURNING id INTO v_redemption_id;

  -- Log audit
  PERFORM log_audit('classroom_class_reward_redeemed', 'classroom_redemption', v_redemption_id,
    jsonb_build_object(
      'classroom_id', p_classroom_id,
      'reward_id', p_reward_id,
      'reward_name', v_reward.name,
      'cost', v_reward.cost
    ));

  RETURN v_redemption_id;
END;
$$;