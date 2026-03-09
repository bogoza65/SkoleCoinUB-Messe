import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { demoAssignments, addDemoAssignment, updateDemoAssignment, deleteDemoAssignment } from '@/lib/demoStore';

export interface Assignment {
  id: string;
  classroomId: string;
  classroomName?: string;
  title: string;
  description: string | null;
  subject: string;
  dueDate: string;
  createdAt: string;
  createdBy: string;
}

export function useAssignments(classroomId?: string) {
  const { isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['assignments', classroomId, isDemoMode],
    queryFn: async (): Promise<Assignment[]> => {
      if (isDemoMode) {
        let assignments = demoAssignments.get();
        if (classroomId) {
          assignments = assignments.filter(a => a.classroomId === classroomId);
        }
        return assignments;
      }

      let query = supabase
        .from('assignments')
        .select(`
          id,
          classroom_id,
          title,
          description,
          subject,
          due_date,
          created_at,
          created_by,
          classrooms!inner(name)
        `)
        .order('due_date', { ascending: true });

      if (classroomId) {
        query = query.eq('classroom_id', classroomId);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []).map((a: any) => ({
        id: a.id,
        classroomId: a.classroom_id,
        classroomName: a.classrooms?.name,
        title: a.title,
        description: a.description,
        subject: a.subject,
        dueDate: a.due_date,
        createdAt: a.created_at,
        createdBy: a.created_by,
      }));
    },
  });
}

export function useCreateAssignment() {
  const queryClient = useQueryClient();
  const { isDemoMode, user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      classroomId: string;
      title: string;
      description?: string;
      subject: string;
      dueDate: string;
    }) => {
      if (isDemoMode) {
        const newAssignment: Assignment = {
          id: `demo-assignment-${Date.now()}`,
          classroomId: data.classroomId,
          title: data.title,
          description: data.description || null,
          subject: data.subject,
          dueDate: data.dueDate,
          createdAt: new Date().toISOString(),
          createdBy: user?.id || 'demo-teacher',
        };
        addDemoAssignment(newAssignment);
        return newAssignment;
      }

      const { data: result, error } = await supabase
        .from('assignments')
        .insert({
          classroom_id: data.classroomId,
          title: data.title,
          description: data.description,
          subject: data.subject,
          due_date: data.dueDate,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Oppgave opprettet');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke opprette oppgave: ' + error.message);
    },
  });
}

export function useUpdateAssignment() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      title?: string;
      description?: string;
      subject?: string;
      dueDate?: string;
    }) => {
      if (isDemoMode) {
        updateDemoAssignment(data.id, {
          title: data.title,
          description: data.description,
          subject: data.subject,
          dueDate: data.dueDate,
        });
        return;
      }

      const { error } = await supabase
        .from('assignments')
        .update({
          title: data.title,
          description: data.description,
          subject: data.subject,
          due_date: data.dueDate,
        })
        .eq('id', data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Oppgave oppdatert');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke oppdatere oppgave: ' + error.message);
    },
  });
}

export function useDeleteAssignment() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode) {
        deleteDemoAssignment(id);
        return;
      }

      const { error } = await supabase
        .from('assignments')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      toast.success('Oppgave slettet');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke slette oppgave: ' + error.message);
    },
  });
}
