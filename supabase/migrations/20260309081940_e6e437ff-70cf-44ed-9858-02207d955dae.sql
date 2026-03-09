-- Drop existing FK to rewards table
ALTER TABLE public.classrooms DROP CONSTRAINT IF EXISTS classrooms_goal_reward_id_fkey;

-- Add new FK to classroom_rewards table
ALTER TABLE public.classrooms 
  ADD CONSTRAINT classrooms_goal_reward_id_fkey 
  FOREIGN KEY (goal_reward_id) 
  REFERENCES public.classroom_rewards(id) 
  ON DELETE SET NULL;

-- Enable realtime for classrooms and classroom_wallets
ALTER PUBLICATION supabase_realtime ADD TABLE public.classrooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.classroom_wallets;