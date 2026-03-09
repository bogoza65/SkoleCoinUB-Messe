import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Reward {
  id: string;
  name: string;
  description: string | null;
  cost: number;
  stock: number | null;
  is_active: boolean;
  image_url: string | null;
}

// Demo rewards
const DEMO_REWARDS: Reward[] = [
  { id: 'demo-reward-1', name: 'Ekstra friminutt', description: '15 minutter ekstra pause', cost: 50, stock: 10, is_active: true, image_url: null },
  { id: 'demo-reward-2', name: 'Leksefri dag', description: 'En dag uten lekser', cost: 100, stock: 5, is_active: true, image_url: null },
  { id: 'demo-reward-3', name: 'Velg egen plass', description: 'Velg hvor du vil sitte en dag', cost: 30, stock: null, is_active: true, image_url: null },
  { id: 'demo-reward-4', name: 'Klassefilm', description: 'Bidra til å velge klassefilm', cost: 200, stock: 1, is_active: true, image_url: null },
  { id: 'demo-reward-5', name: 'Lærerassistent', description: 'Vær lærerens hjelper for en dag', cost: 75, stock: 3, is_active: true, image_url: null },
];

export const useRewards = () => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['rewards', user?.schoolId, isDemoMode],
    queryFn: async (): Promise<Reward[]> => {
      if (isDemoMode) {
        return DEMO_REWARDS;
      }

      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .eq('is_active', true)
        .order('cost', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
};
