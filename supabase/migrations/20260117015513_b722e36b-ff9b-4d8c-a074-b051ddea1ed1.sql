-- Fix: Require students to have a school_id before joining classrooms
-- Remove the auto-assignment logic that allows students to join any school

CREATE OR REPLACE FUNCTION public.join_classroom_by_code(p_class_code text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_classroom_id UUID;
  v_classroom_school_id UUID;
  v_student_school_id UUID;
  v_enrollment_id UUID;
  v_existing_enrollment UUID;
BEGIN
  -- Verify student role
  IF NOT has_role(auth.uid(), 'student') THEN
    RAISE EXCEPTION 'Bare elever kan bli med i klasser';
  END IF;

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

  -- SECURITY FIX: Require students to have a school assigned before joining
  -- Students must be assigned to a school by an admin/teacher first
  IF v_student_school_id IS NULL THEN
    RAISE EXCEPTION 'Du må være tilknyttet en skole før du kan bli med i en klasse. Kontakt din lærer eller administrator.';
  END IF;

  -- Check if student is in the same school as the classroom
  IF v_student_school_id != v_classroom_school_id THEN
    RAISE EXCEPTION 'Du kan bare bli med i klasser på din egen skole';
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
$function$;