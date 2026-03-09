import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { getDemoClassrooms, updateDemoClassroom, subscribeToDemoStore } from '@/lib/demoStore';
import { useEffect, useState } from 'react';

export interface Classroom {
  id: string;
  name: string;
  classCode: string;
  teacherId: string | null;
  schoolId: string;
  createdAt: string;
  fridaEnabled: boolean;
}

export interface ClassroomStudent {
  id: string;
  studentId: string;
  classroomId: string;
  studentName?: string;
  studentEmail?: string;
}

const DEMO_STUDENTS: ClassroomStudent[] = [
  { id: 'demo-enroll-1', studentId: 'demo-student-1', classroomId: 'demo-class-1', studentName: 'Emma Hansen', studentEmail: 'emma@demo.no' },
  { id: 'demo-enroll-2', studentId: 'demo-student-2', classroomId: 'demo-class-1', studentName: 'Oliver Johansen', studentEmail: 'oliver@demo.no' },
  { id: 'demo-enroll-3', studentId: 'demo-student-3', classroomId: 'demo-class-2', studentName: 'Nora Andersen', studentEmail: 'nora@demo.no' },
  { id: 'demo-enroll-4', studentId: 'demo-student-4', classroomId: 'demo-class-2', studentName: 'William Larsen', studentEmail: 'william@demo.no' },
  { id: 'demo-enroll-5', studentId: 'demo-student-5', classroomId: 'demo-class-1', studentName: 'Sofie Berg', studentEmail: 'sofie@demo.no' },
];

export const useClassrooms = () => {
  const { user, isDemoMode } = useAuth();
  const queryClient = useQueryClient();
  const [demoVersion, setDemoVersion] = useState(0);

  useEffect(() => {
    if (isDemoMode) {
      return subscribeToDemoStore(() => setDemoVersion(v => v + 1));
    }
  }, [isDemoMode]);

  const classroomsQuery = useQuery({
    queryKey: ['classrooms', user?.schoolId, isDemoMode, demoVersion],
    queryFn: async (): Promise<Classroom[]> => {
      if (isDemoMode) return getDemoClassrooms();

      const { data, error } = await supabase
        .from('classrooms')
        .select('*')
        .eq('school_id', user?.schoolId)
        .order('name');

      if (error) throw error;

      return data.map(c => ({
        id: c.id,
        name: c.name,
        classCode: c.class_code || '',
        teacherId: c.teacher_id,
        schoolId: c.school_id,
        createdAt: c.created_at,
        fridaEnabled: c.frida_enabled ?? true,
      }));
    },
    enabled: !!user,
  });

  const studentsQuery = useQuery({
    queryKey: ['classroom-students', user?.schoolId, isDemoMode],
    queryFn: async (): Promise<ClassroomStudent[]> => {
      if (isDemoMode) return DEMO_STUDENTS;

      // First get classroom students
      const { data: enrollments, error: enrollError } = await supabase
        .from('classroom_students')
        .select('id, student_id, classroom_id');

      if (enrollError) throw enrollError;
      if (!enrollments || enrollments.length === 0) return [];

      // Get unique student IDs
      const studentIds = [...new Set(enrollments.map(e => e.student_id))];

      // Fetch profiles for these students
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name, email')
        .in('user_id', studentIds);

      const profileMap = new Map(
        (profiles || []).map(p => [p.user_id, { name: p.name, email: p.email }])
      );

      return enrollments.map(s => {
        const profile = profileMap.get(s.student_id);
        return {
          id: s.id,
          studentId: s.student_id,
          classroomId: s.classroom_id,
          studentName: profile?.name,
          studentEmail: profile?.email,
        };
      });
    },
    enabled: !!user,
  });

  const createClassroomMutation = useMutation({
    mutationFn: async ({ name, teacherId }: { name: string; teacherId?: string }) => {
      if (isDemoMode) {
        toast.success('Klasse opprettet (demo-modus)');
        return;
      }

      const { error } = await supabase
        .from('classrooms')
        .insert({
          name,
          teacher_id: teacherId || null,
          school_id: user?.schoolId,
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      toast.success('Klasse opprettet!');
    },
    onError: (error: Error) => {
      toast.error('Kunne ikke opprette klasse: ' + error.message);
    },
  });

  const updateClassroomMutation = useMutation({
    mutationFn: async ({ id, name, teacherId, fridaEnabled }: { id: string; name?: string; teacherId?: string | null; fridaEnabled?: boolean }) => {
      if (isDemoMode) {
        updateDemoClassroom(id, { name, teacherId, fridaEnabled });
        return { isDemoMode: true };
      }

      const updates: Record<string, any> = {};
      if (name !== undefined) updates.name = name;
      if (teacherId !== undefined) updates.teacher_id = teacherId;
      if (fridaEnabled !== undefined) updates.frida_enabled = fridaEnabled;

      const { error } = await supabase
        .from('classrooms')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      return { isDemoMode: false };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      queryClient.invalidateQueries({ queryKey: ['my-classroom'] });
      // Don't show toast here - let the caller handle it via onSuccess callback
    },
    onError: (error: Error) => {
      toast.error('Kunne ikke oppdatere klasse: ' + error.message);
    },
  });

  const deleteClassroomMutation = useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode) {
        toast.success('Klasse slettet (demo-modus)');
        return;
      }

      // First remove all students from the classroom
      await supabase
        .from('classroom_students')
        .delete()
        .eq('classroom_id', id);

      const { error } = await supabase
        .from('classrooms')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      queryClient.invalidateQueries({ queryKey: ['classroom-students'] });
      toast.success('Klasse slettet!');
    },
    onError: (error: Error) => {
      toast.error('Kunne ikke slette klasse: ' + error.message);
    },
  });

  const removeStudentMutation = useMutation({
    mutationFn: async ({ studentId, classroomId }: { studentId: string; classroomId: string }) => {
      if (isDemoMode) {
        toast.success('Elev fjernet (demo-modus)');
        return;
      }

      const { error } = await supabase
        .from('classroom_students')
        .delete()
        .eq('student_id', studentId)
        .eq('classroom_id', classroomId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classroom-students'] });
      toast.success('Elev fjernet fra klassen!');
    },
    onError: (error: Error) => {
      toast.error('Kunne ikke fjerne elev: ' + error.message);
    },
  });

  const joinClassroomMutation = useMutation({
    mutationFn: async (classCode: string) => {
      if (isDemoMode) {
        toast.success('Ble med i klassen (demo-modus)');
        return;
      }

      const { error } = await supabase.rpc('join_classroom_by_code', {
        p_class_code: classCode.toUpperCase(),
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      queryClient.invalidateQueries({ queryKey: ['classroom-students'] });
      queryClient.invalidateQueries({ queryKey: ['my-classroom'] });
      toast.success('Du ble med i klassen!');
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const myClassroomQuery = useQuery({
    queryKey: ['my-classroom', user?.id, isDemoMode, demoVersion],
    queryFn: async () => {
      if (isDemoMode) {
        const classrooms = getDemoClassrooms();
        return { classroom: classrooms[0], enrollment: DEMO_STUDENTS[0] };
      }

      const { data, error } = await supabase
        .from('classroom_students')
        .select(`
          id,
          classroom_id,
          classrooms (id, name, class_code, teacher_id, school_id, created_at, frida_enabled)
        `)
        .eq('student_id', user?.id)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      const classroom = data.classrooms as any;
      return {
        enrollment: {
          id: data.id,
          studentId: user?.id || '',
          classroomId: data.classroom_id,
        },
        classroom: classroom ? {
          id: classroom.id,
          name: classroom.name,
          classCode: classroom.class_code,
          teacherId: classroom.teacher_id,
          schoolId: classroom.school_id,
          createdAt: classroom.created_at,
          fridaEnabled: classroom.frida_enabled ?? true,
        } : null,
      };
    },
    enabled: !!user && user.role === 'student',
  });

  return {
    classrooms: classroomsQuery.data || [],
    isLoading: classroomsQuery.isLoading,
    students: studentsQuery.data || [],
    createClassroom: createClassroomMutation.mutate,
    isCreating: createClassroomMutation.isPending,
    updateClassroom: updateClassroomMutation.mutate,
    isUpdating: updateClassroomMutation.isPending,
    deleteClassroom: deleteClassroomMutation.mutate,
    isDeleting: deleteClassroomMutation.isPending,
    removeStudent: removeStudentMutation.mutate,
    isRemovingStudent: removeStudentMutation.isPending,
    joinClassroom: joinClassroomMutation.mutate,
    isJoining: joinClassroomMutation.isPending,
    myClassroom: myClassroomQuery.data,
    isLoadingMyClassroom: myClassroomQuery.isLoading,
  };
};
