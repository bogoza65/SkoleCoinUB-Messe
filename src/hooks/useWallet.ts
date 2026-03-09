import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { getDemoWallet, getDemoTransactions, subscribeToDemoStore } from '@/lib/demoStore';
import { useEffect, useState } from 'react';

interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  total_earned: number;
  total_spent: number;
}

interface Transaction {
  id: string;
  wallet_id: string;
  amount: number;
  type: string;
  description: string;
  category: string | null;
  created_at: string;
  awarded_by: string | null;
  status: string;
  awarder_name?: string;
}

export const useWallet = () => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  // Subscribe to realtime wallet changes
  useEffect(() => {
    if (!user?.id || isDemoMode) return;

    const channel = supabase
      .channel(`wallet-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'wallets',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['wallet'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isDemoMode, queryClient]);

  return useQuery({
    queryKey: ['wallet', user?.id, isDemoMode, demoVersion],
    queryFn: async (): Promise<Wallet | null> => {
      if (isDemoMode) {
        return getDemoWallet();
      }

      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user,
    refetchInterval: 30000,
  });
};

export const useTransactions = () => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  // Subscribe to realtime transaction changes
  useEffect(() => {
    if (!user?.id || isDemoMode) return;

    // We need the wallet id to filter, but we can listen broadly and invalidate
    const channel = supabase
      .channel(`transactions-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'coin_transactions',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['transactions'] });
          queryClient.invalidateQueries({ queryKey: ['wallet'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isDemoMode, queryClient]);

  return useQuery({
    queryKey: ['transactions', user?.id, isDemoMode, demoVersion],
    queryFn: async (): Promise<Transaction[]> => {
      if (isDemoMode) {
        return getDemoTransactions();
      }

      // First get wallet
      const { data: wallet } = await supabase
        .from('wallets')
        .select('id')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (!wallet) return [];

      // Get transactions
      const { data: transactions, error } = await supabase
        .from('coin_transactions')
        .select('*')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get awarder names
      const awarderIds = transactions
        ?.filter(t => t.awarded_by)
        .map(t => t.awarded_by!) || [];

      if (awarderIds.length === 0) return transactions || [];

      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', awarderIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p.name]) || []);

      return (transactions || []).map(t => ({
        ...t,
        awarder_name: t.awarded_by ? profileMap.get(t.awarded_by) : undefined,
      }));
    },
    enabled: !!user,
    refetchInterval: 30000,
  });
};
