
-- Allow teachers to manage rewards in their school
CREATE POLICY "Teachers can manage rewards in their school"
ON public.rewards
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'teacher'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
)
WITH CHECK (
  has_role(auth.uid(), 'teacher'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
);

-- Allow teachers to view all rewards (including inactive) in their school
CREATE POLICY "Teachers can view all rewards in their school"
ON public.rewards
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'teacher'::app_role) 
  AND school_id = get_user_school_id(auth.uid())
);
