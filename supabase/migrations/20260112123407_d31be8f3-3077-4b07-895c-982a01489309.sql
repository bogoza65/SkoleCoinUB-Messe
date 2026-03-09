-- Allow admins to insert profiles (for creating users)
CREATE POLICY "Admins can insert profiles"
ON public.profiles
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role)
);

-- Allow admins to view all profiles in their school
CREATE POLICY "Admins can view all profiles in their school"
ON public.profiles
FOR SELECT
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
);

-- Allow admins to update profiles in their school
CREATE POLICY "Admins can update profiles in their school"
ON public.profiles
FOR UPDATE
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
);

-- Allow admins to insert user roles
CREATE POLICY "Admins can insert user roles"
ON public.user_roles
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to update user roles for users in their school
CREATE POLICY "Admins can update user roles in their school"
ON public.user_roles
FOR UPDATE
USING (
  has_role(auth.uid(), 'admin'::app_role)
  AND user_id IN (
    SELECT p.user_id FROM profiles p
    WHERE p.school_id = get_user_school_id(auth.uid())
  )
);

-- Allow admins to insert schools
CREATE POLICY "Admins can insert schools"
ON public.schools
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to update their own school
CREATE POLICY "Admins can update their own school"
ON public.schools
FOR UPDATE
USING (id = get_user_school_id(auth.uid()) AND has_role(auth.uid(), 'admin'::app_role));

-- Allow admins to insert wallets (for new users)
CREATE POLICY "Admins can insert wallets"
ON public.wallets
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Allow teachers to also view all profiles in their school (needed for grant coins)
CREATE POLICY "Teachers can view all profiles in their school"
ON public.profiles
FOR SELECT
USING (
  has_role(auth.uid(), 'teacher'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
);