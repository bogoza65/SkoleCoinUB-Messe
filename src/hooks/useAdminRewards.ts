import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface Reward {
  id: string;
  name: string;
  description: string | null;
  cost: number;
  stock: number | null;
  isActive: boolean;
  imageUrl: string | null;
}

interface CreateRewardData {
  name: string;
  description?: string;
  cost: number;
  stock?: number | null;
}

interface UpdateRewardData {
  id: string;
  name?: string;
  description?: string;
  cost?: number;
  stock?: number | null;
  isActive?: boolean;
}

export const useAdminRewards = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const rewardsQuery = useQuery({
    queryKey: ['admin-rewards', user?.schoolId],
    queryFn: async (): Promise<Reward[]> => {
      if (isDemoMode) {
        return [
          { id: '1', name: 'Friminutt-pass', description: '15 min ekstra friminutt', cost: 50, stock: null, isActive: true, imageUrl: null },
          { id: '2', name: 'Leksefri', description: 'Slipper én lekse', cost: 100, stock: 5, isActive: true, imageUrl: null },
          { id: '3', name: 'Premie fra skapet', description: 'Velg premie fra premie-skapet', cost: 200, stock: 10, isActive: true, imageUrl: null },
        ];
      }

      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description,
        cost: r.cost,
        stock: r.stock,
        isActive: r.is_active,
        imageUrl: r.image_url,
      }));
    },
    enabled: !!user && (user.role === 'admin' || isDemoMode),
  });

  const createRewardMutation = useMutation({
    mutationFn: async (data: CreateRewardData) => {
      if (isDemoMode) {
        return { id: 'demo-new-' + Date.now(), ...data, isActive: true, imageUrl: null };
      }

      const { data: result, error } = await supabase
        .from('rewards')
        .insert({
          name: data.name,
          description: data.description,
          cost: data.cost,
          stock: data.stock,
          school_id: user!.schoolId,
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rewards'] });
      toast({
        title: 'Belønning opprettet',
        description: 'Den nye belønningen er nå tilgjengelig.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke opprette belønning',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateRewardMutation = useMutation({
    mutationFn: async (data: UpdateRewardData) => {
      if (isDemoMode) {
        return data;
      }

      const { error } = await supabase
        .from('rewards')
        .update({
          name: data.name,
          description: data.description,
          cost: data.cost,
          stock: data.stock,
          is_active: data.isActive,
        })
        .eq('id', data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rewards'] });
      toast({
        title: 'Belønning oppdatert',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke oppdatere belønning',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteRewardMutation = useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode) {
        return;
      }

      const { error } = await supabase
        .from('rewards')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-rewards'] });
      toast({
        title: 'Belønning slettet',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke slette belønning',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    rewards: rewardsQuery.data ?? [],
    isLoading: rewardsQuery.isLoading,
    error: rewardsQuery.error,
    createReward: createRewardMutation.mutate,
    updateReward: updateRewardMutation.mutate,
    deleteReward: deleteRewardMutation.mutate,
    isCreating: createRewardMutation.isPending,
  };
};
