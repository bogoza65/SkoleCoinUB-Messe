import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useSyncExternalStore } from 'react';
import { 
  subscribeToDemoStore, 
  getDemoClassroomRewards,
  addDemoClassroomReward,
  updateDemoClassroomReward,
  deleteDemoClassroomReward
} from '@/lib/demoStore';

export interface ClassroomReward {
  id: string;
  classroom_id: string;
  name: string;
  description: string | null;
  cost: number;
  stock: number | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  created_by: string;
}

// Demo mode hook
const useDemoClassroomRewards = () => {
  return useSyncExternalStore(subscribeToDemoStore, getDemoClassroomRewards);
};

// Fetch classroom rewards for a specific classroom
export const useClassroomRewards = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();
  const demoRewards = useDemoClassroomRewards();

  return useQuery({
    queryKey: ['classroom-rewards', classroomId],
    queryFn: async () => {
      if (isDemoMode) {
        return demoRewards.filter(r => r.classroom_id === classroomId);
      }

      const { data, error } = await supabase
        .from('classroom_rewards')
        .select('*')
        .eq('classroom_id', classroomId!)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ClassroomReward[];
    },
    enabled: !!(classroomId && (user || isDemoMode)),
  });
};

// Create classroom reward
export const useCreateClassroomReward = () => {
  const queryClient = useQueryClient();
  const { user, isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      classroomId: string;
      name: string;
      description?: string;
      cost: number;
      stock?: number | null;
    }) => {
      if (isDemoMode) {
        const id = addDemoClassroomReward({
          classroom_id: data.classroomId,
          name: data.name,
          description: data.description || null,
          cost: data.cost,
          stock: data.stock ?? null,
          image_url: null,
          created_by: 'demo-teacher-1',
        });
        return id;
      }

      const { data: result, error } = await supabase
        .from('classroom_rewards')
        .insert({
          classroom_id: data.classroomId,
          name: data.name,
          description: data.description || null,
          cost: data.cost,
          stock: data.stock ?? null,
          created_by: user!.id,
        })
        .select()
        .single();

      if (error) throw error;
      return result.id;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['classroom-rewards', variables.classroomId] });
      toast.success('Premie opprettet!');
    },
    onError: (error: Error) => {
      toast.error(`Kunne ikke opprette premie: ${error.message}`);
    },
  });
};

// Update classroom reward
export const useUpdateClassroomReward = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      classroomId: string;
      name?: string;
      description?: string | null;
      cost?: number;
      stock?: number | null;
      is_active?: boolean;
    }) => {
      if (isDemoMode) {
        updateDemoClassroomReward(data.id, {
          name: data.name,
          description: data.description,
          cost: data.cost,
          stock: data.stock,
          is_active: data.is_active,
        });
        return true;
      }

      const { error } = await supabase
        .from('classroom_rewards')
        .update({
          ...(data.name !== undefined && { name: data.name }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.cost !== undefined && { cost: data.cost }),
          ...(data.stock !== undefined && { stock: data.stock }),
          ...(data.is_active !== undefined && { is_active: data.is_active }),
        })
        .eq('id', data.id);

      if (error) throw error;
      return true;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['classroom-rewards', variables.classroomId] });
      toast.success('Premie oppdatert!');
    },
    onError: (error: Error) => {
      toast.error(`Kunne ikke oppdatere premie: ${error.message}`);
    },
  });
};

// Delete classroom reward
export const useDeleteClassroomReward = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: { id: string; classroomId: string }) => {
      if (isDemoMode) {
        deleteDemoClassroomReward(data.id);
        return true;
      }

      const { error } = await supabase
        .from('classroom_rewards')
        .delete()
        .eq('id', data.id);

      if (error) throw error;
      return true;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['classroom-rewards', variables.classroomId] });
      toast.success('Premie slettet!');
    },
    onError: (error: Error) => {
      toast.error(`Kunne ikke slette premie: ${error.message}`);
    },
  });
};

// Redeem a classroom-specific reward (from classroom_rewards table)
export const useRedeemClassroomClassReward = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: { classroomId: string; rewardId: string }) => {
      if (isDemoMode) {
        // Use existing demo function with classroom rewards
        const { redeemDemoClassroomClassReward } = await import('@/lib/demoStore');
        const result = redeemDemoClassroomClassReward(data.classroomId, data.rewardId);
        if (!result.success) {
          throw new Error(result.error || 'Kunne ikke løse inn premie');
        }
        return result.redemptionId;
      }

      const { data: result, error } = await supabase
        .rpc('redeem_classroom_class_reward', {
          p_classroom_id: data.classroomId,
          p_reward_id: data.rewardId,
        });

      if (error) throw error;
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet', variables.classroomId] });
      queryClient.invalidateQueries({ queryKey: ['classroom-rewards', variables.classroomId] });
      queryClient.invalidateQueries({ queryKey: ['classroom-redemptions', variables.classroomId] });
      toast.success('Premie innløst fra klassekassen!');
    },
    onError: (error: Error) => {
      toast.error(`Kunne ikke løse inn premie: ${error.message}`);
    },
  });
};
