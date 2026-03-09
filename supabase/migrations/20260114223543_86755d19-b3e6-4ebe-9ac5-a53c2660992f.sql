-- Add classroom treasury (klassekasse) table
CREATE TABLE public.classroom_wallets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0,
  total_earned INTEGER NOT NULL DEFAULT 0,
  total_spent INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(classroom_id)
);

-- Enable RLS on classroom_wallets
ALTER TABLE public.classroom_wallets ENABLE ROW LEVEL SECURITY;

-- Policies for classroom_wallets
CREATE POLICY "Users can view classroom wallets in their school"
ON public.classroom_wallets
FOR SELECT
USING (
  classroom_id IN (
    SELECT id FROM classrooms WHERE school_id = get_user_school_id(auth.uid())
  )
);

CREATE POLICY "Teachers can insert classroom wallets"
ON public.classroom_wallets
FOR INSERT
WITH CHECK (
  (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role))
  AND classroom_id IN (
    SELECT id FROM classrooms WHERE school_id = get_user_school_id(auth.uid())
  )
);

-- Add used_at field to redemption_requests for tracking when reward was used
ALTER TABLE public.redemption_requests
ADD COLUMN used_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Add used_by field to track who marked it as used
ALTER TABLE public.redemption_requests
ADD COLUMN used_by UUID DEFAULT NULL;

-- Create function to award coins to classroom
CREATE OR REPLACE FUNCTION public.award_classroom_coins(
  p_classroom_id UUID,
  p_amount INTEGER,
  p_description TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_wallet_id UUID;
  v_transaction_id UUID;
BEGIN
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
  INSERT INTO coin_transactions (wallet_id, amount, type, description, awarded_by)
  VALUES (v_wallet_id, p_amount, 'grant', p_description, auth.uid())
  RETURNING id INTO v_transaction_id;
  
  -- Log audit
  PERFORM log_audit('award_classroom_coins', 'classroom_wallet', p_classroom_id, 
    jsonb_build_object('amount', p_amount, 'description', p_description));
  
  RETURN v_transaction_id;
END;
$$;

-- Create function to mark redemption as used
CREATE OR REPLACE FUNCTION public.mark_redemption_used(
  p_request_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if user is teacher or admin
  IF NOT (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  
  -- Update redemption
  UPDATE redemption_requests
  SET 
    used_at = now(),
    used_by = auth.uid()
  WHERE id = p_request_id AND status = 'approved' AND used_at IS NULL;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Redemption not found or already used';
  END IF;
  
  -- Log audit
  PERFORM log_audit('mark_redemption_used', 'redemption_request', p_request_id, '{}'::jsonb);
  
  RETURN TRUE;
END;
$$;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.award_classroom_coins TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_redemption_used TO authenticated;