-- Create homework/assignments table
CREATE TABLE public.assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  classroom_id UUID NOT NULL REFERENCES public.classrooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID NOT NULL
);

-- Create calendar events table
CREATE TABLE public.calendar_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL DEFAULT 'general', -- 'lesson', 'exam', 'activity', 'holiday', 'general'
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID NOT NULL
);

-- Enable RLS
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

-- Assignment policies
CREATE POLICY "Teachers can manage assignments in their school"
ON public.assignments
FOR ALL
USING (
  (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin'))
  AND classroom_id IN (
    SELECT id FROM public.classrooms WHERE school_id = get_user_school_id(auth.uid())
  )
);

CREATE POLICY "Students can view assignments in their classrooms"
ON public.assignments
FOR SELECT
USING (
  classroom_id IN (
    SELECT classroom_id FROM public.classroom_students WHERE student_id = auth.uid()
  )
);

-- Calendar event policies
CREATE POLICY "Teachers can manage calendar events in their school"
ON public.calendar_events
FOR ALL
USING (
  (has_role(auth.uid(), 'teacher') OR has_role(auth.uid(), 'admin'))
  AND school_id = get_user_school_id(auth.uid())
);

CREATE POLICY "Users can view calendar events in their school"
ON public.calendar_events
FOR SELECT
USING (
  school_id = get_user_school_id(auth.uid())
  AND (
    classroom_id IS NULL 
    OR classroom_id IN (SELECT classroom_id FROM public.classroom_students WHERE student_id = auth.uid())
    OR has_role(auth.uid(), 'teacher')
    OR has_role(auth.uid(), 'admin')
  )
);

-- Add indexes for performance
CREATE INDEX idx_assignments_classroom ON public.assignments(classroom_id);
CREATE INDEX idx_assignments_due_date ON public.assignments(due_date);
CREATE INDEX idx_calendar_events_school ON public.calendar_events(school_id);
CREATE INDEX idx_calendar_events_start_time ON public.calendar_events(start_time);