import { useQuery } from '@tanstack/react-query';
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

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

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
  });
};

export const useTransactions = () => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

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
  });
};
