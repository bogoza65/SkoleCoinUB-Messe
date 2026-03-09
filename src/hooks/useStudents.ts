import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { getDemoStudents, subscribeToDemoStore } from '@/lib/demoStore';
import { useEffect, useState } from 'react';

export interface StudentWithWallet {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalEarned: number;
  classroomId?: string;
  classroomName?: string;
}

export const useStudents = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();
  const [demoVersion, setDemoVersion] = useState(0);

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  return useQuery({
    queryKey: ['students', user?.schoolId, classroomId, isDemoMode, demoVersion],
    queryFn: async (): Promise<StudentWithWallet[]> => {
      // Return demo data in demo mode
      if (isDemoMode) {
        const students = getDemoStudents();
        if (classroomId) {
          return students.filter(s => s.classroomId === classroomId);
        }
        return students;
      }

      // Get students in the same school as the current user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) throw new Error('Not authenticated');

      // Get teacher's school
      const { data: teacherProfile } = await supabase
        .from('profiles')
        .select('school_id')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (!teacherProfile?.school_id) {
        return [];
      }

      // Get all student profiles in the school
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, name, email')
        .eq('school_id', teacherProfile.school_id);

      if (profilesError) throw profilesError;

      // Get student user_ids
      const userIds = profiles?.map(p => p.user_id) || [];

      if (userIds.length === 0) {
        return [];
      }

      // Get roles to filter students only
      const { data: roles } = await supabase
        .from('user_roles')
        .select('user_id, role')
        .in('user_id', userIds)
        .eq('role', 'student');

      const studentIds = roles?.map(r => r.user_id) || [];

      if (studentIds.length === 0) {
        return [];
      }

      // Get classroom enrollments with classroom names
      const { data: enrollments } = await supabase
        .from('classroom_students')
        .select(`
          student_id,
          classroom_id,
          classrooms (id, name)
        `)
        .in('student_id', studentIds);

      const enrollmentMap = new Map(
        enrollments?.map((e: any) => [
          e.student_id, 
          { classroomId: e.classroom_id, classroomName: e.classrooms?.name }
        ]) || []
      );

      // Get wallets for students
      const { data: wallets } = await supabase
        .from('wallets')
        .select('user_id, balance, total_earned')
        .in('user_id', studentIds);

      const walletMap = new Map(wallets?.map(w => [w.user_id, w]) || []);

      // Combine data and filter by classroom if specified
      let result = profiles
        ?.filter(p => studentIds.includes(p.user_id))
        .map(p => {
          const enrollment = enrollmentMap.get(p.user_id);
          return {
            id: p.user_id,
            name: p.name,
            email: p.email,
            balance: walletMap.get(p.user_id)?.balance || 0,
            totalEarned: walletMap.get(p.user_id)?.total_earned || 0,
            classroomId: enrollment?.classroomId,
            classroomName: enrollment?.classroomName,
          };
        }) || [];

      // Filter by classroom if specified
      if (classroomId) {
        result = result.filter(s => s.classroomId === classroomId);
      }

      return result;
    },
    enabled: !!user,
  });
};
