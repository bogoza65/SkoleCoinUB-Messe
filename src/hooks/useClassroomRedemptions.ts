import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { subscribeToDemoStore, getDemoClassroomRedemptions, redeemDemoClassroomReward } from '@/lib/demoStore';

interface ClassroomRedemption {
  id: string;
  classroom_id: string;
  reward_id: string;
  redeemed_by: string;
  cost: number;
  status: string;
  created_at: string;
  used_at: string | null;
  reward?: {
    name: string;
    description: string | null;
    image_url: string | null;
  };
}

// Hook to get demo classroom redemptions with reactivity
const useDemoClassroomRedemptions = () => {
  return useSyncExternalStore(subscribeToDemoStore, getDemoClassroomRedemptions, getDemoClassroomRedemptions);
};

export const useClassroomRedemptions = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();
  const demoRedemptions = useDemoClassroomRedemptions();

  return useQuery({
    queryKey: ['classroom-redemptions', classroomId, isDemoMode ? demoRedemptions : null],
    queryFn: async (): Promise<ClassroomRedemption[]> => {
      if (isDemoMode) {
        return demoRedemptions.filter(r => r.classroom_id === classroomId);
      }

      if (!classroomId) return [];

      const { data, error } = await supabase
        .from('classroom_redemptions')
        .select(`
          *,
          reward:rewards(name, description, image_url)
        `)
        .eq('classroom_id', classroomId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as ClassroomRedemption[];
    },
    enabled: !!classroomId && !!user,
  });
};

export const useAllClassroomRedemptions = () => {
  const { user, isDemoMode } = useAuth();
  const demoRedemptions = useDemoClassroomRedemptions();

  return useQuery({
    queryKey: ['all-classroom-redemptions', isDemoMode ? demoRedemptions : null],
    queryFn: async (): Promise<ClassroomRedemption[]> => {
      if (isDemoMode) {
        return demoRedemptions;
      }

      const { data, error } = await supabase
        .from('classroom_redemptions')
        .select(`
          *,
          reward:rewards(name, description, image_url)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as ClassroomRedemption[];
    },
    enabled: !!user,
  });
};

export const useRedeemClassroomReward = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async ({ classroomId, rewardId }: { 
      classroomId: string; 
      rewardId: string;
    }) => {
      if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const result = redeemDemoClassroomReward(classroomId, rewardId);
        if (!result.success) {
          throw new Error(result.error);
        }
        return result.redemptionId;
      }

      const { data, error } = await supabase.rpc('redeem_classroom_reward', {
        p_classroom_id: classroomId,
        p_reward_id: rewardId,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Force refetch all related queries
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['all-classroom-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['classroom-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['all-classroom-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['rewards'] });
      toast({
        title: 'Premie innløst! 🎉',
        description: 'Klassekassen har brukt coins på en premie.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke innløse premie',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
