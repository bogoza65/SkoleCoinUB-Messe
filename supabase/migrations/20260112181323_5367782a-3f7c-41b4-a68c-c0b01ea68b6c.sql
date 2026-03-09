-- Opprett super-admin bruker sanderlarsen07@gmail.com
-- Merk: Vi må også oppdatere is_super_admin funksjonen for å inkludere den nye e-posten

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
    AND email = ANY(ARRAY['admin@skolecoin.no', 'super@skolecoin.no', 'sanderlarsen07@gmail.com'])
  )
$$;