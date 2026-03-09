-- Create a separate transaction table for classroom wallets
CREATE TABLE IF NOT EXISTS public.classroom_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  classroom_wallet_id UUID NOT NULL REFERENCES classroom_wallets(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'earned',
  description TEXT NOT NULL,
  awarded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT classroom_transactions_type_check CHECK (type = ANY (ARRAY['earned'::text, 'spent'::text]))
);

-- Enable RLS
ALTER TABLE public.classroom_transactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for classroom_transactions
CREATE POLICY "Users can view classroom transactions in their school"
  ON public.classroom_transactions
  FOR SELECT
  USING (
    classroom_wallet_id IN (
      SELECT cw.id FROM classroom_wallets cw
      JOIN classrooms c ON c.id = cw.classroom_id
      WHERE c.school_id = get_user_school_id(auth.uid())
    )
  );

CREATE POLICY "Teachers can insert classroom transactions"
  ON public.classroom_transactions
  FOR INSERT
  WITH CHECK (
    has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')
  );

-- Update the award_classroom_coins function to use the new table
CREATE OR REPLACE FUNCTION public.award_classroom_coins(p_classroom_id uuid, p_amount integer, p_description text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
  
  -- Create transaction record in the classroom_transactions table
  INSERT INTO classroom_transactions (classroom_wallet_id, amount, type, description, awarded_by)
  VALUES (v_wallet_id, p_amount, 'earned', p_description, auth.uid())
  RETURNING id INTO v_transaction_id;
  
  -- Log audit
  PERFORM log_audit('award_classroom_coins', 'classroom_wallet', p_classroom_id, 
    jsonb_build_object('amount', p_amount, 'description', p_description));
  
  RETURN v_transaction_id;
END;
$function$;