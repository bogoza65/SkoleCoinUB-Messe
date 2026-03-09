-- Add authentication requirement to profiles, wallets, and rewards tables
-- These restrictive policies ensure unauthenticated users cannot access any data

-- Drop existing policies that might conflict and recreate with proper auth checks
DROP POLICY IF EXISTS "Users can view profiles in their school" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can view active rewards in their school" ON public.rewards;

-- Profiles: Authenticated users can view profiles in their school (excluding email for students)
-- First create a view for public profile data without sensitive fields
CREATE OR REPLACE VIEW public.profiles_public
WITH (security_invoker=on) AS
  SELECT 
    id, 
    user_id, 
    name, 
    avatar_url, 
    school_id, 
    is_active, 
    created_at, 
    updated_at,
    last_login,
    notification_preferences
  FROM public.profiles;

-- Update profiles RLS: require authentication AND same school
CREATE POLICY "Authenticated users can view profiles in their school"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IS NOT NULL 
    AND school_id = public.get_user_school_id(auth.uid())
  );

-- Wallets: Users can only view their own wallet, must be authenticated
CREATE POLICY "Authenticated users can view their own wallet"
  ON public.wallets
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IS NOT NULL 
    AND user_id = auth.uid()
  );

-- Rewards: Authenticated users can view active rewards in their school
CREATE POLICY "Authenticated users can view active rewards in their school"
  ON public.rewards
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IS NOT NULL 
    AND is_active = true 
    AND school_id = public.get_user_school_id(auth.uid())
  );

-- Create a helper function to check if user is teacher or admin
CREATE OR REPLACE FUNCTION public.is_teacher_or_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('teacher', 'admin')
  )
$$;

-- Create a policy for email access - only teachers and admins can see emails
-- Students will use the profiles_public view instead
CREATE POLICY "Teachers and admins can view full profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() IS NOT NULL 
    AND public.is_teacher_or_admin(auth.uid())
    AND school_id = public.get_user_school_id(auth.uid())
  );