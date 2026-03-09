import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { awardDemoCoins } from '@/lib/demoStore';
import { toast } from 'sonner';

interface AwardCoinsParams {
  studentId: string;
  amount: number;
  description: string;
  category?: string;
}

export const useAwardCoins = () => {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async ({ studentId, amount, description, category }: AwardCoinsParams) => {
      if (isDemoMode) {
        const result = awardDemoCoins(studentId, amount, description, category);
        if (!result) throw new Error('Kunne ikke tildele coins i demo-modus');
        return result;
      }

      const { data, error } = await supabase.rpc('award_coins', {
        p_student_id: studentId,
        p_amount: amount,
        p_description: description,
        p_category: category || null,
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      toast.success('Coins tildelt!');
    },
    onError: (error: Error) => {
      toast.error('Kunne ikke tildele coins: ' + error.message);
    },
  });
};
