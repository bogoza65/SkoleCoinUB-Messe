import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getDemoClassroomWallets, awardDemoClassroomCoins, subscribeToDemoStore } from '@/lib/demoStore';

interface ClassroomWallet {
  id: string;
  classroom_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

// Hook to get demo classroom wallets with reactivity
const useDemoClassroomWallets = () => {
  return useSyncExternalStore(subscribeToDemoStore, getDemoClassroomWallets, getDemoClassroomWallets);
};

export const useClassroomWallet = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();
  const demoWallets = useDemoClassroomWallets();

  return useQuery({
    queryKey: ['classroom-wallet', classroomId, isDemoMode ? demoWallets : null],
    queryFn: async (): Promise<ClassroomWallet | null> => {
      if (isDemoMode) {
        const wallet = demoWallets.find(w => w.classroom_id === classroomId);
        return wallet || {
          id: 'demo-classroom-wallet-new',
          classroom_id: classroomId || 'demo-classroom',
          balance: 0,
          total_earned: 0,
          total_spent: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }

      if (!classroomId) return null;

      const { data, error } = await supabase
        .from('classroom_wallets')
        .select('*')
        .eq('classroom_id', classroomId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!classroomId && !!user,
  });
};

export const useAwardClassroomCoins = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async ({ classroomId, amount, description }: { 
      classroomId: string; 
      amount: number; 
      description: string;
    }) => {
      if (isDemoMode) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const result = awardDemoClassroomCoins(classroomId, amount, description);
        return result;
      }

      const { data, error } = await supabase.rpc('award_classroom_coins', {
        p_classroom_id: classroomId,
        p_amount: amount,
        p_description: description,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      // Force refetch all related queries
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['all-classroom-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      toast({
        title: 'Coins tildelt til klassekassen! 🎉',
        description: 'Klassekassen har fått nye SkoleCoin.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke tildele coins',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
