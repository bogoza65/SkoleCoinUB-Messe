import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

// Liste over e-poster som har super-admin tilgang
const SUPER_ADMIN_EMAILS = [
  'admin@skolecoin.no',
  'super@skolecoin.no',
  'sanderlarsen07@gmail.com',
];

interface School {
  id: string;
  name: string;
  address: string | null;
  createdAt: Date;
  userCount?: number;
}

interface UserProfile {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  schoolId: string | null;
  schoolName?: string;
  createdAt: Date;
}

interface CreateSchoolData {
  name: string;
  address?: string;
}

interface CreateUserData {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
  schoolId: string;
}

export const useSuperAdmin = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Sjekk om bruker har super-admin tilgang
  const isSuperAdmin = user?.email && SUPER_ADMIN_EMAILS.includes(user.email.toLowerCase());

  // Hent alle skoler
  const schoolsQuery = useQuery({
    queryKey: ['superadmin-schools'],
    queryFn: async (): Promise<School[]> => {
      const { data: schools, error } = await supabase
        .from('schools')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Hent antall brukere per skole
      const { data: profiles } = await supabase
        .from('profiles')
        .select('school_id');

      const countMap = new Map<string, number>();
      profiles?.forEach(p => {
        if (p.school_id) {
          countMap.set(p.school_id, (countMap.get(p.school_id) || 0) + 1);
        }
      });

      return schools.map(s => ({
        id: s.id,
        name: s.name,
        address: s.address,
        createdAt: new Date(s.created_at),
        userCount: countMap.get(s.id) || 0,
      }));
    },
    enabled: !!isSuperAdmin,
  });

  // Hent alle brukere
  const usersQuery = useQuery({
    queryKey: ['superadmin-users'],
    queryFn: async (): Promise<UserProfile[]> => {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Hent roller
      const userIds = profiles.map(p => p.user_id);
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds);

      const roleMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);

      // Hent skolenavn
      const schoolIds = [...new Set(profiles.map(p => p.school_id).filter(Boolean))];
      const { data: schools } = await supabase
        .from('schools')
        .select('id, name')
        .in('id', schoolIds as string[]);

      const schoolMap = new Map(schools?.map(s => [s.id, s.name]) || []);

      return profiles.map(p => ({
        id: p.id,
        userId: p.user_id,
        name: p.name,
        email: p.email,
        role: (roleMap.get(p.user_id) || 'student') as 'student' | 'teacher' | 'admin',
        schoolId: p.school_id,
        schoolName: p.school_id ? schoolMap.get(p.school_id) : undefined,
        createdAt: new Date(p.created_at),
      }));
    },
    enabled: !!isSuperAdmin,
  });

  // Opprett ny skole
  const createSchoolMutation = useMutation({
    mutationFn: async (data: CreateSchoolData) => {
      const { data: school, error } = await supabase
        .from('schools')
        .insert({
          name: data.name,
          address: data.address || null,
        })
        .select()
        .single();

      if (error) throw error;
      return school;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      toast({
        title: 'Skole opprettet',
        description: 'Den nye skolen er nå tilgjengelig.',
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

  // Opprett ny bruker via edge function
  const createUserMutation = useMutation({
    mutationFn: async (data: CreateUserData) => {
      const { data: result, error } = await supabase.functions.invoke('admin-create-user', {
        body: data,
      });

      // Edge function may return error in different formats
      if (error) {
        // Try to extract the actual error message from the response
        const errorMessage = error.message || 'Ukjent feil ved opprettelse av bruker';
        throw new Error(errorMessage);
      }
      
      if (result?.error) {
        // Handle specific error messages
        let userFriendlyMessage = result.error;
        if (result.error.includes('already been registered')) {
          userFriendlyMessage = 'En bruker med denne e-postadressen finnes allerede';
        } else if (result.error.includes('username already exists')) {
          userFriendlyMessage = 'Brukernavnet er allerede i bruk';
        }
        throw new Error(userFriendlyMessage);
      }

      return result.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-users'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      toast({
        title: 'Bruker opprettet',
        description: 'Den nye brukeren kan nå logge inn.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke opprette bruker',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Oppdater brukerens skole
  const updateUserSchoolMutation = useMutation({
    mutationFn: async ({ userId, schoolId }: { userId: string; schoolId: string }) => {
      const { error } = await supabase
        .from('profiles')
        .update({ school_id: schoolId })
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-users'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      toast({
        title: 'Bruker oppdatert',
        description: 'Brukerens skole er oppdatert.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke oppdatere bruker',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Oppdater brukerens rolle
  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: 'student' | 'teacher' | 'admin' }) => {
      const { error } = await supabase
        .from('user_roles')
        .update({ role })
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-users'] });
      toast({
        title: 'Rolle oppdatert',
        description: 'Brukerens rolle er oppdatert.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke oppdatere rolle',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Slett bruker via edge function
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data: result, error } = await supabase.functions.invoke('admin-delete-user', {
        body: { userId },
      });

      if (error) {
        let errorMsg = 'Kunne ikke slette bruker';
        try {
          const errorBody = typeof error.context === 'object' ? error.context : JSON.parse(error.message);
          errorMsg = errorBody?.error || errorMsg;
        } catch {
          if (error.message && !error.message.includes('non-2xx')) {
            errorMsg = error.message;
          }
        }
        throw new Error(errorMsg);
      }

      if (result?.error) throw new Error(result.error);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-users'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      toast({
        title: 'Bruker slettet',
        description: 'Brukeren er fjernet fra systemet.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke slette bruker',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Oppdater brukerens passord via edge function
  const updatePasswordMutation = useMutation({
    mutationFn: async ({ userId, newPassword }: { userId: string; newPassword: string }) => {
      const { data: result, error } = await supabase.functions.invoke('admin-update-password', {
        body: { userId, newPassword },
      });

      if (error) {
        let errorMsg = 'Kunne ikke oppdatere passord';
        try {
          const errorBody = typeof error.context === 'object' ? error.context : JSON.parse(error.message);
          errorMsg = errorBody?.error || errorMsg;
        } catch {
          if (error.message && !error.message.includes('non-2xx')) {
            errorMsg = error.message;
          }
        }
        throw new Error(errorMsg);
      }

      if (result?.error) throw new Error(result.error);
      return result;
    },
    onSuccess: () => {
      toast({
        title: 'Passord oppdatert',
        description: 'Brukerens passord er endret.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke oppdatere passord',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Slett skole
  const deleteSchoolMutation = useMutation({
    mutationFn: async (schoolId: string) => {
      const { error } = await supabase
        .from('schools')
        .delete()
        .eq('id', schoolId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      toast({
        title: 'Skole slettet',
        description: 'Skolen er fjernet fra systemet.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Kunne ikke slette skole',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Nullstill alt for en skole (via database function)
  const resetSchoolMutation = useMutation({
    mutationFn: async (schoolId: string) => {
      console.log('Starting school reset for:', schoolId);
      
      const { data, error } = await supabase.rpc('reset_school_data', {
        p_school_id: schoolId
      });

      if (error) {
        console.error('Reset school error:', error);
        throw error;
      }

      console.log('School reset completed:', data);
      return { schoolId };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['superadmin-schools'] });
      queryClient.invalidateQueries({ queryKey: ['superadmin-users'] });
      toast({
        title: 'Skole nullstilt',
        description: 'Alle data for skolen er nullstilt (lekser, kalender, coins, osv.).',
      });
    },
    onError: (error: Error) => {
      console.error('Reset school error:', error);
      toast({
        title: 'Kunne ikke nullstille skole',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    isSuperAdmin,
    schools: schoolsQuery.data ?? [],
    users: usersQuery.data ?? [],
    isLoadingSchools: schoolsQuery.isLoading,
    isLoadingUsers: usersQuery.isLoading,
    createSchool: createSchoolMutation.mutate,
    isCreatingSchool: createSchoolMutation.isPending,
    createUser: createUserMutation.mutate,
    isCreatingUser: createUserMutation.isPending,
    updateUserSchool: updateUserSchoolMutation.mutate,
    updateUserRole: updateUserRoleMutation.mutate,
    deleteUser: deleteUserMutation.mutate,
    isDeletingUser: deleteUserMutation.isPending,
    updatePassword: updatePasswordMutation.mutate,
    isUpdatingPassword: updatePasswordMutation.isPending,
    deleteSchool: deleteSchoolMutation.mutate,
    resetSchool: resetSchoolMutation.mutate,
    isResettingSchool: resetSchoolMutation.isPending,
    refetchSchools: schoolsQuery.refetch,
    refetchUsers: usersQuery.refetch,
  };
};

export const SUPER_ADMIN_EMAILS_LIST = SUPER_ADMIN_EMAILS;
