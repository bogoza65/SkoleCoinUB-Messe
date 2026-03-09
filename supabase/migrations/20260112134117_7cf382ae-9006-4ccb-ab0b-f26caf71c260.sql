-- Add class_code to classrooms table for students to join via code
ALTER TABLE public.classrooms ADD COLUMN IF NOT EXISTS class_code TEXT UNIQUE;

-- Create function to generate unique class codes
CREATE OR REPLACE FUNCTION public.generate_class_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    -- Generate 6 character alphanumeric code
    new_code := UPPER(SUBSTRING(MD5(RANDOM()::TEXT) FROM 1 FOR 6));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM public.classrooms WHERE class_code = new_code) INTO code_exists;
    
    IF NOT code_exists THEN
      RETURN new_code;
    END IF;
  END LOOP;
END;
$$;

-- Auto-generate class codes for new classrooms
CREATE OR REPLACE FUNCTION public.set_class_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.class_code IS NULL THEN
    NEW.class_code := public.generate_class_code();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_classroom_code ON public.classrooms;
CREATE TRIGGER set_classroom_code
  BEFORE INSERT ON public.classrooms
  FOR EACH ROW
  EXECUTE FUNCTION public.set_class_code();

-- Generate codes for existing classrooms without one
UPDATE public.classrooms 
SET class_code = public.generate_class_code() 
WHERE class_code IS NULL;

-- Create function for students to join a classroom
CREATE OR REPLACE FUNCTION public.join_classroom_by_code(p_class_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_classroom_id UUID;
  v_classroom_school_id UUID;
  v_student_school_id UUID;
  v_enrollment_id UUID;
  v_existing_enrollment UUID;
BEGIN
  -- Get classroom details
  SELECT id, school_id INTO v_classroom_id, v_classroom_school_id
  FROM classrooms
  WHERE class_code = UPPER(p_class_code);

  IF v_classroom_id IS NULL THEN
    RAISE EXCEPTION 'Ugyldig klassekode';
  END IF;

  -- Get student's school ID
  SELECT school_id INTO v_student_school_id
  FROM profiles
  WHERE user_id = auth.uid();

  -- Check if student is in the same school (or assign them to school if none)
  IF v_student_school_id IS NOT NULL AND v_student_school_id != v_classroom_school_id THEN
    RAISE EXCEPTION 'Du kan bare bli med i klasser på din egen skole';
  END IF;

  -- Update student's school_id if not set
  IF v_student_school_id IS NULL THEN
    UPDATE profiles SET school_id = v_classroom_school_id WHERE user_id = auth.uid();
  END IF;

  -- Check if already enrolled
  SELECT id INTO v_existing_enrollment
  FROM classroom_students
  WHERE classroom_id = v_classroom_id AND student_id = auth.uid();

  IF v_existing_enrollment IS NOT NULL THEN
    RETURN v_existing_enrollment;
  END IF;

  -- Enroll student
  INSERT INTO classroom_students (classroom_id, student_id)
  VALUES (v_classroom_id, auth.uid())
  RETURNING id INTO v_enrollment_id;

  -- Log audit
  PERFORM log_audit('join_classroom', 'classroom', v_classroom_id, jsonb_build_object('class_code', p_class_code));

  RETURN v_enrollment_id;
END;
$$;

-- Allow students to insert their own enrollment via the function
DROP POLICY IF EXISTS "Students can join classrooms" ON public.classroom_students;
CREATE POLICY "Students can join classrooms"
  ON public.classroom_students
  FOR INSERT
  WITH CHECK (student_id = auth.uid() AND has_role(auth.uid(), 'student'));

-- Allow teachers/admins to manage classroom enrollments
DROP POLICY IF EXISTS "Teachers can manage enrollments" ON public.classroom_students;
CREATE POLICY "Teachers can manage enrollments"
  ON public.classroom_students
  FOR ALL
  USING (
    (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) AND
    classroom_id IN (
      SELECT id FROM classrooms WHERE school_id = get_user_school_id(auth.uid())
    )
  );

-- Update classrooms policy for teachers to create classrooms in their school
DROP POLICY IF EXISTS "Teachers can create classrooms" ON public.classrooms;
CREATE POLICY "Teachers can create classrooms"
  ON public.classrooms
  FOR INSERT
  WITH CHECK (
    (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin')) AND
    school_id = get_user_school_id(auth.uid())
  );

-- Allow admins to manage classrooms
DROP POLICY IF EXISTS "Admins can manage classrooms" ON public.classrooms;
CREATE POLICY "Admins can manage classrooms"
  ON public.classrooms
  FOR ALL
  USING (
    has_role(auth.uid(), 'admin') AND school_id = get_user_school_id(auth.uid())
  );