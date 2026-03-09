import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { 
  getDemoRedemptions, 
  redeemDemoReward, 
  approveDemoRedemption, 
  rejectDemoRedemption,
  subscribeToDemoStore 
} from '@/lib/demoStore';
import { useEffect, useState } from 'react';

interface Redemption {
  id: string;
  reward_id: string;
  student_id: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string | null;
  created_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  used_at: string | null;
  used_by: string | null;
  reward?: {
    id: string;
    name: string;
    cost: number;
    description: string | null;
  };
  student?: {
    name: string;
    email: string;
  };
}

// Hook for student to get their own redemptions
export const useMyRedemptions = () => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  // Realtime subscription for redemption updates
  useEffect(() => {
    if (!user?.id || isDemoMode) return;

    const channel = supabase
      .channel(`my-redemptions-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'redemption_requests',
          filter: `student_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['my-redemptions'] });
          queryClient.invalidateQueries({ queryKey: ['wallet'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, isDemoMode, queryClient]);

  return useQuery({
    queryKey: ['my-redemptions', user?.id, isDemoMode, demoVersion],
    queryFn: async (): Promise<Redemption[]> => {
      if (isDemoMode) {
        return getDemoRedemptions().filter(r => r.student_id === 'demo-student-1');
      }

      const { data, error } = await supabase
        .from('redemption_requests')
        .select(`
          *,
          reward:rewards(id, name, cost, description)
        `)
        .eq('student_id', user!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Redemption[];
    },
    enabled: !!user,
    refetchInterval: 30000,
  });
};

// Hook for teachers/admins to get pending redemptions
export const usePendingRedemptions = () => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  // Realtime for teachers seeing new requests
  useEffect(() => {
    if (!user?.id || isDemoMode || (user.role !== 'teacher' && user.role !== 'admin')) return;

    const channel = supabase
      .channel(`pending-redemptions-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'redemption_requests',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['pending-redemptions'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, user?.role, isDemoMode, queryClient]);

  return useQuery({
    queryKey: ['pending-redemptions', user?.schoolId, isDemoMode, demoVersion],
    queryFn: async (): Promise<Redemption[]> => {
      if (isDemoMode) {
        return getDemoRedemptions().filter(r => r.status === 'pending');
      }

      const { data, error } = await supabase
        .from('redemption_requests')
        .select(`
          *,
          reward:rewards(id, name, cost, description)
        `)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get student profiles
      const studentIds = data?.map(r => r.student_id) || [];
      if (studentIds.length === 0) return [];

      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name, email')
        .in('user_id', studentIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      return (data || []).map(r => ({
        ...r,
        student: profileMap.get(r.student_id),
      })) as Redemption[];
    },
    enabled: !!user && (user.role === 'teacher' || user.role === 'admin'),
    refetchInterval: 30000,
  });
};

// Hook for student to redeem a reward
export const useRedeemReward = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user, isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (rewardId: string) => {
      if (isDemoMode) {
        const result = redeemDemoReward(rewardId, 'demo-student-1');
        if (!result) throw new Error('Ikke nok coins eller belønning ikke funnet');
        return result;
      }

      const { data, error } = await supabase.rpc('redeem_reward', {
        p_reward_id: rewardId,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['pending-redemptions'] });
      toast({
        title: 'Forespørsel sendt!',
        description: 'Din forespørsel er sendt til godkjenning.',
      });
    },
    onError: () => {
      // Errors are handled in the component using showChildFriendlyError
    },
  });
};

// Hook for teacher/admin to approve redemption
export const useApproveRedemption = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (requestId: string) => {
      if (isDemoMode) {
        const result = approveDemoRedemption(requestId);
        if (!result) throw new Error('Kunne ikke godkjenne forespørsel');
        return result;
      }

      const { data, error } = await supabase.rpc('approve_redemption', {
        p_request_id: requestId,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      toast({
        title: 'Godkjent!',
        description: 'Belønningen er godkjent og coins trukket.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke godkjenne',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};

// Hook for teacher/admin to reject redemption
export const useRejectRedemption = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async ({ requestId, notes }: { requestId: string; notes?: string }) => {
      if (isDemoMode) {
        const result = rejectDemoRedemption(requestId, notes);
        if (!result) throw new Error('Kunne ikke avvise forespørsel');
        return result;
      }

      const { data, error } = await supabase.rpc('reject_redemption', {
        p_request_id: requestId,
        p_notes: notes || null,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-redemptions'] });
      toast({
        title: 'Avvist',
        description: 'Forespørselen er avvist.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke avvise',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
