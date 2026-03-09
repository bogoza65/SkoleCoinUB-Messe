-- Allow teachers to update classrooms in their school (for setting goal_reward_id, etc.)
CREATE POLICY "Teachers can update classrooms in their school"
  ON public.classrooms
  FOR UPDATE
  TO authenticated
  USING (
    has_role(auth.uid(), 'teacher'::app_role) 
    AND school_id = get_user_school_id(auth.uid())
  )
  WITH CHECK (
    has_role(auth.uid(), 'teacher'::app_role) 
    AND school_id = get_user_school_id(auth.uid())
  );