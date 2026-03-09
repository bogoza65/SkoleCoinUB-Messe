-- Create notifications table for activity center
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL, -- 'coins_received', 'assignment_posted', 'calendar_event', 'redemption_approved', 'redemption_rejected'
  title TEXT NOT NULL,
  message TEXT,
  reference_id UUID, -- ID of related entity (transaction, assignment, etc.)
  reference_type TEXT, -- 'transaction', 'assignment', 'calendar_event', 'redemption'
  is_read BOOLEAN NOT NULL DEFAULT false,
  is_claimed BOOLEAN NOT NULL DEFAULT false, -- For coin notifications that need to be "claimed"
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
USING (user_id = auth.uid());

-- Users can update their own notifications (mark as read/claimed)
CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
USING (user_id = auth.uid());

-- Teachers/Admins can create notifications
CREATE POLICY "Teachers can create notifications"
ON public.notifications
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'teacher'::app_role) OR has_role(auth.uid(), 'admin'::app_role));

-- Create index for faster queries
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = false;

-- Function to create notification when coins are awarded
CREATE OR REPLACE FUNCTION public.create_coin_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_user_id UUID;
  v_awarded_by_name TEXT;
BEGIN
  -- Get user_id from wallet
  SELECT user_id INTO v_user_id FROM public.wallets WHERE id = NEW.wallet_id;
  
  -- Get name of person who awarded coins
  IF NEW.awarded_by IS NOT NULL THEN
    SELECT name INTO v_awarded_by_name FROM public.profiles WHERE user_id = NEW.awarded_by;
  END IF;
  
  -- Create notification only for 'earned' type transactions
  IF NEW.type = 'earned' AND NEW.amount > 0 THEN
    INSERT INTO public.notifications (user_id, type, title, message, reference_id, reference_type, metadata)
    VALUES (
      v_user_id,
      'coins_received',
      'Du har mottatt SkoleCoin!',
      COALESCE(v_awarded_by_name, 'En lærer') || ' har sendt deg ' || NEW.amount || ' SkoleCoin',
      NEW.id,
      'transaction',
      jsonb_build_object('amount', NEW.amount, 'description', NEW.description, 'category', NEW.category)
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for coin notifications
CREATE TRIGGER trigger_coin_notification
AFTER INSERT ON public.coin_transactions
FOR EACH ROW
EXECUTE FUNCTION public.create_coin_notification();

-- Function to create notification when assignment is posted
CREATE OR REPLACE FUNCTION public.create_assignment_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_student RECORD;
  v_classroom_name TEXT;
BEGIN
  -- Get classroom name
  SELECT name INTO v_classroom_name FROM public.classrooms WHERE id = NEW.classroom_id;
  
  -- Create notification for all students in the classroom
  FOR v_student IN 
    SELECT cs.student_id 
    FROM public.classroom_students cs 
    WHERE cs.classroom_id = NEW.classroom_id
  LOOP
    INSERT INTO public.notifications (user_id, type, title, message, reference_id, reference_type, metadata)
    VALUES (
      v_student.student_id,
      'assignment_posted',
      'Ny lekse lagt ut',
      NEW.title || ' i ' || COALESCE(v_classroom_name, 'din klasse'),
      NEW.id,
      'assignment',
      jsonb_build_object('subject', NEW.subject, 'due_date', NEW.due_date)
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for assignment notifications
CREATE TRIGGER trigger_assignment_notification
AFTER INSERT ON public.assignments
FOR EACH ROW
EXECUTE FUNCTION public.create_assignment_notification();

-- Function to create notification when calendar event is posted
CREATE OR REPLACE FUNCTION public.create_calendar_notification()
RETURNS TRIGGER AS $$
DECLARE
  v_student RECORD;
BEGIN
  -- If classroom_id is set, notify only that classroom's students
  IF NEW.classroom_id IS NOT NULL THEN
    FOR v_student IN 
      SELECT cs.student_id 
      FROM public.classroom_students cs 
      WHERE cs.classroom_id = NEW.classroom_id
    LOOP
      INSERT INTO public.notifications (user_id, type, title, message, reference_id, reference_type, metadata)
      VALUES (
        v_student.student_id,
        'calendar_event',
        'Ny hendelse i kalenderen',
        NEW.title,
        NEW.id,
        'calendar_event',
        jsonb_build_object('event_type', NEW.event_type, 'start_time', NEW.start_time)
      );
    END LOOP;
  ELSE
    -- Notify all students in the school
    FOR v_student IN 
      SELECT cs.student_id 
      FROM public.classroom_students cs 
      JOIN public.classrooms c ON c.id = cs.classroom_id
      WHERE c.school_id = NEW.school_id
    LOOP
      INSERT INTO public.notifications (user_id, type, title, message, reference_id, reference_type, metadata)
      VALUES (
        v_student.student_id,
        'calendar_event',
        'Ny hendelse i kalenderen',
        NEW.title,
        NEW.id,
        'calendar_event',
        jsonb_build_object('event_type', NEW.event_type, 'start_time', NEW.start_time)
      );
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for calendar event notifications
CREATE TRIGGER trigger_calendar_notification
AFTER INSERT ON public.calendar_events
FOR EACH ROW
EXECUTE FUNCTION public.create_calendar_notification();