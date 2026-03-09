import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { getDemoWallet, getDemoTransactions, getDemoAssignments, getDemoCalendarEvents } from '@/lib/demoStore';

export interface StudentContext {
  name?: string;
  balance?: number;
  totalEarned?: number;
  totalSpent?: number;
  recentTransactions?: Array<{ amount: number; description: string; date: string }>;
  assignments?: Array<{ title: string; subject: string; dueDate: string; description?: string }>;
  calendarEvents?: Array<{ title: string; eventType: string; startTime: string; endTime?: string; location?: string }>;
}

export const useStudentContext = () => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['student-context', user?.id, isDemoMode],
    queryFn: async (): Promise<StudentContext> => {
      if (isDemoMode) {
        // Return demo data
        const wallet = getDemoWallet();
        const transactions = getDemoTransactions();
        const assignments = getDemoAssignments();
        const events = getDemoCalendarEvents();

        return {
          name: user?.name || 'Demo Elev',
          balance: wallet.balance,
          totalEarned: wallet.total_earned,
          totalSpent: wallet.total_spent,
          recentTransactions: transactions.slice(0, 5).map(tx => ({
            amount: tx.amount,
            description: tx.description,
            date: format(new Date(tx.created_at), 'dd. MMM', { locale: nb }),
          })),
          assignments: assignments.map(a => ({
            title: a.title,
            subject: a.subject,
            dueDate: format(new Date(a.due_date), 'EEEE dd. MMM', { locale: nb }),
            description: a.description || undefined,
          })),
          calendarEvents: events.map(e => ({
            title: e.title,
            eventType: e.event_type,
            startTime: format(new Date(e.start_time), 'EEEE dd. MMM HH:mm', { locale: nb }),
            endTime: e.end_time ? format(new Date(e.end_time), 'HH:mm') : undefined,
            location: e.location || undefined,
          })),
        };
      }

      if (!user) return {};

      // Fetch wallet data
      const { data: wallet } = await supabase
        .from('wallets')
        .select('id, balance, total_earned, total_spent')
        .eq('user_id', user.id)
        .single();

      let recentTransactions: Array<{ amount: number; description: string; date: string }> = [];
      
      if (wallet) {
        const { data: transactions } = await supabase
          .from('coin_transactions')
          .select('amount, description, created_at')
          .eq('wallet_id', wallet.id)
          .order('created_at', { ascending: false })
          .limit(5);

        if (transactions) {
          recentTransactions = transactions.map(tx => ({
            amount: tx.amount,
            description: tx.description,
            date: format(new Date(tx.created_at), 'dd. MMM', { locale: nb }),
          }));
        }
      }

      // Fetch assignments from student's classrooms
      const { data: enrollments } = await supabase
        .from('classroom_students')
        .select('classroom_id')
        .eq('student_id', user.id);

      let assignments: Array<{ title: string; subject: string; dueDate: string; description?: string }> = [];
      
      if (enrollments && enrollments.length > 0) {
        const classroomIds = enrollments.map(e => e.classroom_id);
        const { data: assignmentData } = await supabase
          .from('assignments')
          .select('title, subject, due_date, description')
          .in('classroom_id', classroomIds)
          .gte('due_date', new Date().toISOString())
          .order('due_date', { ascending: true })
          .limit(10);

        if (assignmentData) {
          assignments = assignmentData.map(a => ({
            title: a.title,
            subject: a.subject,
            dueDate: format(new Date(a.due_date), 'EEEE dd. MMM', { locale: nb }),
            description: a.description || undefined,
          }));
        }
      }

      // Fetch calendar events for user's school
      let calendarEvents: Array<{ title: string; eventType: string; startTime: string; endTime?: string; location?: string }> = [];
      
      if (user.schoolId) {
        const { data: events } = await supabase
          .from('calendar_events')
          .select('title, event_type, start_time, end_time, location')
          .eq('school_id', user.schoolId)
          .gte('start_time', new Date().toISOString())
          .order('start_time', { ascending: true })
          .limit(10);

        if (events) {
          calendarEvents = events.map(e => ({
            title: e.title,
            eventType: e.event_type,
            startTime: format(new Date(e.start_time), 'EEEE dd. MMM HH:mm', { locale: nb }),
            endTime: e.end_time ? format(new Date(e.end_time), 'HH:mm') : undefined,
            location: e.location || undefined,
          }));
        }
      }

      return {
        name: user.name,
        balance: wallet?.balance,
        totalEarned: wallet?.total_earned,
        totalSpent: wallet?.total_spent,
        recentTransactions,
        assignments,
        calendarEvents,
      };
    },
    enabled: !!user || isDemoMode,
    staleTime: 30000, // Cache for 30 seconds
  });
};
