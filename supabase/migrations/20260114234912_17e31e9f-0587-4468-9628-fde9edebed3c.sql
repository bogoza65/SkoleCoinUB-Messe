-- Fix the award_classroom_coins function to use 'earned' instead of 'grant'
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
  
  -- Create transaction record using 'earned' type (valid value for check constraint)
  INSERT INTO coin_transactions (wallet_id, amount, type, description, category, awarded_by, status)
  VALUES (v_wallet_id, p_amount, 'earned', p_description, 'classroom', auth.uid(), 'approved')
  RETURNING id INTO v_transaction_id;
  
  -- Log audit
  PERFORM log_audit('award_classroom_coins', 'classroom_wallet', p_classroom_id, 
    jsonb_build_object('amount', p_amount, 'description', p_description));
  
  RETURN v_transaction_id;
END;
$function$;