-- Add username column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN username TEXT UNIQUE;

-- Create index for faster username lookups
CREATE INDEX idx_profiles_username ON public.profiles(username);

-- Create a function to look up user by email or username
CREATE OR REPLACE FUNCTION public.get_user_by_identifier(identifier TEXT)
RETURNS TABLE(user_id UUID, email TEXT, username TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If identifier contains @, search by email
  IF identifier LIKE '%@%' THEN
    RETURN QUERY 
    SELECT p.user_id, p.email, p.username
    FROM profiles p
    WHERE LOWER(p.email) = LOWER(identifier)
    LIMIT 1;
  ELSE
    -- Otherwise search by username
    RETURN QUERY 
    SELECT p.user_id, p.email, p.username
    FROM profiles p
    WHERE LOWER(p.username) = LOWER(identifier)
    LIMIT 1;
  END IF;
END;
$$;

-- Grant execute permission to authenticated and anon users (for login)
GRANT EXECUTE ON FUNCTION public.get_user_by_identifier(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_by_identifier(TEXT) TO anon;