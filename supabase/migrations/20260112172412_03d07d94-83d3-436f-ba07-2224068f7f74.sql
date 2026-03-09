-- Lag en funksjon for å sjekke om en bruker er super-admin basert på e-post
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
    AND email = ANY(ARRAY['admin@skolecoin.no', 'super@skolecoin.no'])
  )
$$;

-- Oppdater policies for schools tabellen for å tillate super-admins å lese alle skoler
CREATE POLICY "Super admins can view all schools"
ON public.schools
FOR SELECT
USING (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can insert schools"
ON public.schools
FOR INSERT
WITH CHECK (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can delete schools"
ON public.schools
FOR DELETE
USING (is_super_admin(auth.uid()));

-- Oppdater policies for profiles tabellen for å tillate super-admins
CREATE POLICY "Super admins can view all profiles"
ON public.profiles
FOR SELECT
USING (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can update all profiles"
ON public.profiles
FOR UPDATE
USING (is_super_admin(auth.uid()));

-- Oppdater policies for user_roles tabellen for å tillate super-admins
CREATE POLICY "Super admins can view all roles"
ON public.user_roles
FOR SELECT
USING (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can insert roles"
ON public.user_roles
FOR INSERT
WITH CHECK (is_super_admin(auth.uid()));

CREATE POLICY "Super admins can update all roles"
ON public.user_roles
FOR UPDATE
USING (is_super_admin(auth.uid()));