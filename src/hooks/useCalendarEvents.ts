import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { demoCalendarEvents, addDemoCalendarEvent, updateDemoCalendarEvent, deleteDemoCalendarEvent } from '@/lib/demoStore';

export interface CalendarEvent {
  id: string;
  schoolId: string;
  classroomId: string | null;
  classroomName?: string;
  title: string;
  description: string | null;
  eventType: string;
  startTime: string;
  endTime: string | null;
  location: string | null;
  createdAt: string;
  createdBy: string;
}

export function useCalendarEvents(classroomId?: string) {
  const { isDemoMode, user } = useAuth();

  return useQuery({
    queryKey: ['calendar-events', classroomId, isDemoMode],
    queryFn: async (): Promise<CalendarEvent[]> => {
      if (isDemoMode) {
        let events = demoCalendarEvents.get();
        if (classroomId) {
          events = events.filter(e => e.classroomId === classroomId || e.classroomId === null);
        }
        return events;
      }

      let query = supabase
        .from('calendar_events')
        .select(`
          id,
          school_id,
          classroom_id,
          title,
          description,
          event_type,
          start_time,
          end_time,
          location,
          created_at,
          created_by,
          classrooms(name)
        `)
        .order('start_time', { ascending: true });

      if (classroomId) {
        query = query.or(`classroom_id.eq.${classroomId},classroom_id.is.null`);
      }

      const { data, error } = await query;

      if (error) throw error;

      return (data || []).map((e: any) => ({
        id: e.id,
        schoolId: e.school_id,
        classroomId: e.classroom_id,
        classroomName: e.classrooms?.name,
        title: e.title,
        description: e.description,
        eventType: e.event_type,
        startTime: e.start_time,
        endTime: e.end_time,
        location: e.location,
        createdAt: e.created_at,
        createdBy: e.created_by,
      }));
    },
  });
}

export function useCreateCalendarEvent() {
  const queryClient = useQueryClient();
  const { isDemoMode, user } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      classroomId?: string | null;
      title: string;
      description?: string;
      eventType: string;
      startTime: string;
      endTime?: string;
      location?: string;
    }) => {
      if (isDemoMode) {
        const newEvent: CalendarEvent = {
          id: `demo-event-${Date.now()}`,
          schoolId: 'demo-school',
          classroomId: data.classroomId || null,
          title: data.title,
          description: data.description || null,
          eventType: data.eventType,
          startTime: data.startTime,
          endTime: data.endTime || null,
          location: data.location || null,
          createdAt: new Date().toISOString(),
          createdBy: user?.id || 'demo-teacher',
        };
        addDemoCalendarEvent(newEvent);
        return newEvent;
      }

      // Get user's school_id
      const { data: profile } = await supabase
        .from('profiles')
        .select('school_id')
        .eq('user_id', user?.id)
        .single();

      if (!profile?.school_id) {
        throw new Error('Kunne ikke finne skole');
      }

      const { data: result, error } = await supabase
        .from('calendar_events')
        .insert({
          school_id: profile.school_id,
          classroom_id: data.classroomId || null,
          title: data.title,
          description: data.description,
          event_type: data.eventType,
          start_time: data.startTime,
          end_time: data.endTime,
          location: data.location,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Hendelse opprettet');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke opprette hendelse: ' + error.message);
    },
  });
}

export function useUpdateCalendarEvent() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (data: {
      id: string;
      title?: string;
      description?: string;
      eventType?: string;
      startTime?: string;
      endTime?: string | null;
      location?: string | null;
      classroomId?: string | null;
    }) => {
      if (isDemoMode) {
        updateDemoCalendarEvent(data.id, {
          title: data.title,
          description: data.description,
          eventType: data.eventType,
          startTime: data.startTime,
          endTime: data.endTime,
          location: data.location,
          classroomId: data.classroomId,
        });
        return;
      }

      const { error } = await supabase
        .from('calendar_events')
        .update({
          title: data.title,
          description: data.description,
          event_type: data.eventType,
          start_time: data.startTime,
          end_time: data.endTime,
          location: data.location,
          classroom_id: data.classroomId,
        })
        .eq('id', data.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Hendelse oppdatert');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke oppdatere hendelse: ' + error.message);
    },
  });
}

export function useDeleteCalendarEvent() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useAuth();

  return useMutation({
    mutationFn: async (id: string) => {
      if (isDemoMode) {
        deleteDemoCalendarEvent(id);
        return;
      }

      const { error } = await supabase
        .from('calendar_events')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar-events'] });
      toast.success('Hendelse slettet');
    },
    onError: (error: any) => {
      toast.error('Kunne ikke slette hendelse: ' + error.message);
    },
  });
}
