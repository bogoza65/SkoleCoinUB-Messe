import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export interface Notification {
  id: string;
  user_id: string;
  type: 'coins_received' | 'assignment_posted' | 'calendar_event' | 'redemption_approved' | 'redemption_rejected';
  title: string;
  message: string | null;
  reference_id: string | null;
  reference_type: string | null;
  is_read: boolean;
  is_claimed: boolean;
  metadata: {
    amount?: number;
    description?: string;
    category?: string;
    subject?: string;
    due_date?: string;
    event_type?: string;
    start_time?: string;
  };
  created_at: string;
}

export const useNotifications = () => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async (): Promise<Notification[]> => {
      if (isDemoMode) {
        // Return demo notifications
        return [
          {
            id: 'demo-notif-1',
            user_id: 'demo-student',
            type: 'coins_received',
            title: 'Du har mottatt SkoleCoin!',
            message: 'Demo Lærer har sendt deg 50 SkoleCoin',
            reference_id: 'demo-tx-1',
            reference_type: 'transaction',
            is_read: false,
            is_claimed: false,
            metadata: { amount: 50, description: 'Flott innsats i timen!', category: 'participation' },
            created_at: new Date().toISOString(),
          },
          {
            id: 'demo-notif-2',
            user_id: 'demo-student',
            type: 'assignment_posted',
            title: 'Ny lekse lagt ut',
            message: 'Matematikk oppgaver i Demo Klasse',
            reference_id: 'demo-assignment-1',
            reference_type: 'assignment',
            is_read: false,
            is_claimed: false,
            metadata: { subject: 'Matematikk', due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() },
            created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          },
        ];
      }

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Notification[];
    },
    enabled: !!user?.id || isDemoMode,
    staleTime: 10000, // 10 seconds
  });
};

export const useUnreadNotificationCount = () => {
  const { data: notifications = [] } = useNotifications();
  
  return notifications.filter(n => !n.is_read).length;
};

export const useUnclaimedCoinNotifications = () => {
  const { data: notifications = [] } = useNotifications();
  
  return notifications.filter(n => n.type === 'coins_received' && !n.is_claimed);
};

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      if (isDemoMode) return;

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useClaimCoins = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      if (isDemoMode) {
        // Simulate claiming
        await new Promise(resolve => setTimeout(resolve, 1500));
        return;
      }

      const { error } = await supabase
        .from('notifications')
        .update({ is_claimed: true, is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      toast.success('SkoleCoin mottatt!');
    },
    onError: () => {
      toast.error('Kunne ikke hente coins');
    },
  });
};

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  const { user, isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async () => {
      if (isDemoMode) return;

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user?.id)
        .eq('is_read', false);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};
