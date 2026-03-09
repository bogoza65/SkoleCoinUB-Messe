import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AdminStats {
  totalUsers: number;
  totalStudents: number;
  totalTeachers: number;
  totalCoinsAwarded: number;
  totalCoinsSpent: number;
  totalRewards: number;
  pendingRedemptions: number;
}

export const useAdminStats = () => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['admin-stats', user?.schoolId],
    queryFn: async (): Promise<AdminStats> => {
      if (isDemoMode) {
        return {
          totalUsers: 25,
          totalStudents: 20,
          totalTeachers: 4,
          totalCoinsAwarded: 5420,
          totalCoinsSpent: 2150,
          totalRewards: 8,
          pendingRedemptions: 3,
        };
      }

      // Get user counts by role
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id');

      if (profilesError) throw profilesError;

      const userIds = profiles.map(p => p.user_id);
      
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds);

      if (rolesError) throw rolesError;

      const totalStudents = roles.filter(r => r.role === 'student').length;
      const totalTeachers = roles.filter(r => r.role === 'teacher').length;

      // Get wallet stats
      const { data: wallets, error: walletsError } = await supabase
        .from('wallets')
        .select('total_earned, total_spent')
        .in('user_id', userIds);

      if (walletsError) throw walletsError;

      const totalCoinsAwarded = wallets.reduce((sum, w) => sum + w.total_earned, 0);
      const totalCoinsSpent = wallets.reduce((sum, w) => sum + w.total_spent, 0);

      // Get rewards count
      const { count: rewardsCount, error: rewardsError } = await supabase
        .from('rewards')
        .select('*', { count: 'exact', head: true });

      if (rewardsError) throw rewardsError;

      // Get pending redemptions
      const { count: pendingCount, error: pendingError } = await supabase
        .from('redemption_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      if (pendingError) throw pendingError;

      return {
        totalUsers: profiles.length,
        totalStudents,
        totalTeachers,
        totalCoinsAwarded,
        totalCoinsSpent,
        totalRewards: rewardsCount ?? 0,
        pendingRedemptions: pendingCount ?? 0,
      };
    },
    enabled: !!user && (user.role === 'admin' || isDemoMode),
  });
};
