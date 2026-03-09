import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AuditLog {
  id: string;
  school_id: string;
  actor_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  actor_name?: string;
}

// Demo audit logs
const DEMO_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-1',
    school_id: 'demo-school-1',
    actor_id: 'demo-teacher-1',
    action: 'coins_awarded',
    entity_type: 'coin_transaction',
    entity_id: 'tx-1',
    metadata: { student_id: 'demo-student-1', amount: 50, description: 'Flott innsats' },
    created_at: new Date().toISOString(),
    actor_name: 'Lars Lærer',
  },
  {
    id: 'audit-2',
    school_id: 'demo-school-1',
    actor_id: 'demo-teacher-1',
    action: 'redemption_approved',
    entity_type: 'redemption_request',
    entity_id: 'req-1',
    metadata: { reward_name: 'Ekstra friminutt', cost: 50 },
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    actor_name: 'Lars Lærer',
  },
  {
    id: 'audit-3',
    school_id: 'demo-school-1',
    actor_id: 'demo-admin-1',
    action: 'reward_created',
    entity_type: 'reward',
    entity_id: 'reward-1',
    metadata: { name: 'Leksefri dag', cost: 100 },
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    actor_name: 'Admin Demo',
  },
];

const ACTION_LABELS: Record<string, string> = {
  coins_awarded: 'Coins tildelt',
  redeem_request: 'Innløsningsforespørsel',
  redemption_approved: 'Innløsning godkjent',
  redemption_rejected: 'Innløsning avvist',
  transaction_reversed: 'Transaksjon reversert',
  reward_created: 'Belønning opprettet',
  reward_updated: 'Belønning oppdatert',
  reward_deleted: 'Belønning slettet',
  user_created: 'Bruker opprettet',
  role_updated: 'Rolle oppdatert',
};

export const getActionLabel = (action: string): string => {
  return ACTION_LABELS[action] || action;
};

export const useAuditLogs = (limit = 50) => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['audit-logs', user?.schoolId, isDemoMode, limit],
    queryFn: async (): Promise<AuditLog[]> => {
      if (isDemoMode) {
        return DEMO_AUDIT_LOGS;
      }

      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      // Get actor names
      const actorIds = [...new Set(data?.map(l => l.actor_id) || [])];
      
      if (actorIds.length === 0) {
        return (data || []).map(log => ({
          ...log,
          metadata: (typeof log.metadata === 'object' && log.metadata !== null ? log.metadata : {}) as Record<string, unknown>,
        }));
      }

      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, name')
        .in('user_id', actorIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p.name]) || []);

      return (data || []).map(log => ({
        ...log,
        metadata: (typeof log.metadata === 'object' && log.metadata !== null ? log.metadata : {}) as Record<string, unknown>,
        actor_name: profileMap.get(log.actor_id),
      }));
    },
    enabled: !!user && user.role === 'admin',
  });
};
