import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  createdAt: Date;
  schoolId?: string;
}

interface CreateUserData {
  email: string;
  password: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
}

interface UpdateUserRoleData {
  userId: string;
  role: 'student' | 'teacher' | 'admin';
}

// Demo users storage (persists during session)
let demoUsersStorage: User[] = [
  { id: 'demo-1', name: 'Demo Elev 1', email: 'elev1@demo.no', role: 'student', createdAt: new Date(), schoolId: 'demo-school' },
  { id: 'demo-2', name: 'Demo Elev 2', email: 'elev2@demo.no', role: 'student', createdAt: new Date(), schoolId: 'demo-school' },
  { id: 'demo-3', name: 'Demo Lærer', email: 'laerer@demo.no', role: 'teacher', createdAt: new Date(), schoolId: 'demo-school' },
  { id: 'demo-4', name: 'Demo Admin', email: 'admin@demo.no', role: 'admin', createdAt: new Date(), schoolId: 'demo-school' },
];

export const useAdminUsers = () => {
  const { user, isDemoMode } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const usersQuery = useQuery({
    queryKey: ['admin-users', user?.schoolId, isDemoMode],
    queryFn: async (): Promise<User[]> => {
      if (isDemoMode) {
        return [...demoUsersStorage];
      }

      // Fetch profiles - RLS will filter to same school
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('user_id, name, email, created_at, school_id')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (!profiles || profiles.length === 0) {
        return [];
      }

      // Fetch roles for each user
      const userIds = profiles.map(p => p.user_id);
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds);

      if (rolesError) throw rolesError;

      const roleMap = new Map(roles?.map(r => [r.user_id, r.role]) || []);

      return profiles.map(p => ({
        id: p.user_id,
        name: p.name,
        email: p.email,
        role: (roleMap.get(p.user_id) || 'student') as 'student' | 'teacher' | 'admin',
        createdAt: new Date(p.created_at),
        schoolId: p.school_id || undefined,
      }));
    },
    enabled: !!user && (user.role === 'admin' || isDemoMode),
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: CreateUserData) => {
      if (isDemoMode) {
        // Create a new demo user and add to storage
        const newUser: User = {
          id: 'demo-' + Date.now(),
          name: data.name,
          email: data.email,
          role: data.role,
          createdAt: new Date(),
          schoolId: 'demo-school',
        };
        demoUsersStorage = [newUser, ...demoUsersStorage];
        return newUser;
      }

      const { data: result, error } = await supabase.functions.invoke('admin-create-user', {
        body: { ...data, schoolId: user?.schoolId },
      });

      if (error) throw error;
      if (result.error) throw new Error(result.error);

      return result.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast({
        title: 'Bruker opprettet',
        description: isDemoMode ? 'Demo-bruker opprettet!' : 'Den nye brukeren kan nå logge inn.',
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

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: UpdateUserRoleData) => {
      if (isDemoMode) {
        // Update demo user role
        demoUsersStorage = demoUsersStorage.map(u => 
          u.id === userId ? { ...u, role } : u
        );
        return { userId, role };
      }

      const { error } = await supabase
        .from('user_roles')
        .update({ role })
        .eq('user_id', userId);

      if (error) throw error;

      return { userId, role };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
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

  // Get users grouped by role
  const usersByRole = {
    students: usersQuery.data?.filter(u => u.role === 'student') || [],
    teachers: usersQuery.data?.filter(u => u.role === 'teacher') || [],
    admins: usersQuery.data?.filter(u => u.role === 'admin') || [],
  };

  return {
    users: usersQuery.data ?? [],
    usersByRole,
    isLoading: usersQuery.isLoading,
    error: usersQuery.error,
    createUser: createUserMutation.mutate,
    isCreating: createUserMutation.isPending,
    updateRole: updateRoleMutation.mutate,
    isUpdatingRole: updateRoleMutation.isPending,
    refetch: usersQuery.refetch,
  };
};
