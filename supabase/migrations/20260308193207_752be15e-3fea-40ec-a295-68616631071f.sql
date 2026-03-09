
-- Add goal_reward_id to classrooms so teachers can set a reward goal visible to students
ALTER TABLE public.classrooms 
ADD COLUMN goal_reward_id uuid REFERENCES public.rewards(id) ON DELETE SET NULL DEFAULT NULL;
