import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { markDemoRedemptionUsed } from '@/lib/demoStore';

export const useMarkRedemptionUsed = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (requestId: string) => {
      if (isDemoMode) {
        const result = markDemoRedemptionUsed(requestId);
        if (!result) throw new Error('Kunne ikke markere som brukt');
        return result;
      }

      const { data, error } = await supabase.rpc('mark_redemption_used', {
        p_request_id: requestId,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['my-redemptions'] });
      queryClient.invalidateQueries({ queryKey: ['student-redemptions'] });
      toast({
        title: 'Belønning markert som brukt! ✅',
        description: 'Belønningen er nå i arkivet.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke markere som brukt',
        description: error.message,
        variant: 'destructive',
      });
    },
  });
};
