import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface School {
  id: string;
  name: string;
  address: string | null;
}

interface UpdateSchoolData {
  name?: string;
  address?: string;
}

export const useAdminSchool = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const schoolQuery = useQuery({
    queryKey: ['admin-school', user?.schoolId],
    queryFn: async (): Promise<School | null> => {
      if (isDemoMode) {
        return {
          id: 'demo-school',
          name: 'Demo Skole',
          address: 'Demogate 123, 0000 Oslo',
        };
      }

      if (!user?.schoolId) return null;

      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .eq('id', user.schoolId)
        .maybeSingle();

      if (error) throw error;

      return data ? {
        id: data.id,
        name: data.name,
        address: data.address,
      } : null;
    },
    enabled: !!user && (user.role === 'admin' || isDemoMode),
  });

  const updateSchoolMutation = useMutation({
    mutationFn: async (data: UpdateSchoolData) => {
      if (isDemoMode) {
        return;
      }

      if (!user?.schoolId) throw new Error('No school assigned');

      const { error } = await supabase
        .from('schools')
        .update({
          name: data.name,
          address: data.address,
        })
        .eq('id', user.schoolId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-school'] });
      toast({
        title: 'Skole oppdatert',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke oppdatere skole',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const createSchoolMutation = useMutation({
    mutationFn: async (data: { name: string; address?: string }) => {
      if (isDemoMode) {
        return { id: 'demo-new-school' };
      }

      const { data: result, error } = await supabase
        .from('schools')
        .insert({
          name: data.name,
          address: data.address,
        })
        .select()
        .single();

      if (error) throw error;

      // Update admin's profile with new school_id
      if (user?.id) {
        await supabase
          .from('profiles')
          .update({ school_id: result.id })
          .eq('user_id', user.id);
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-school'] });
      toast({
        title: 'Skole opprettet',
        description: 'Din skole er nå klar til bruk.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke opprette skole',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    school: schoolQuery.data,
    isLoading: schoolQuery.isLoading,
    error: schoolQuery.error,
    updateSchool: updateSchoolMutation.mutate,
    createSchool: createSchoolMutation.mutate,
    isUpdating: updateSchoolMutation.isPending,
    isCreating: createSchoolMutation.isPending,
  };
};
