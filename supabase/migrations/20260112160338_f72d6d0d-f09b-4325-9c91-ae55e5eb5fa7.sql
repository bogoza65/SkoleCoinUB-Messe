-- Add frida_enabled column to classrooms table for teachers to toggle Frida per classroom
ALTER TABLE public.classrooms 
ADD COLUMN frida_enabled BOOLEAN NOT NULL DEFAULT true;

-- Add notification preferences to profiles
ALTER TABLE public.profiles 
ADD COLUMN notification_preferences JSONB DEFAULT '{"email": true, "push": false}'::jsonb;

-- Add last_login tracking to profiles
ALTER TABLE public.profiles 
ADD COLUMN last_login TIMESTAMP WITH TIME ZONE;

-- Create index for performance on frida queries
CREATE INDEX idx_classrooms_frida_enabled ON public.classrooms(frida_enabled) WHERE frida_enabled = false;