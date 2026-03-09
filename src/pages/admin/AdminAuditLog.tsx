import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuditLogs, getActionLabel } from '@/hooks/useAuditLogs';
import { ScrollText, Loader2, User, Gift, Coins, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';

const getActionIcon = (action: string) => {
  if (action.includes('coins')) return Coins;
  if (action.includes('redemption') || action.includes('reward')) return Gift;
  if (action.includes('user') || action.includes('role')) return User;
  return Settings;
};

const getActionColor = (action: string) => {
  if (action.includes('approved') || action.includes('awarded')) return 'bg-success/10 text-success';
  if (action.includes('rejected') || action.includes('reversed')) return 'bg-destructive/10 text-destructive';
  return 'bg-gold/10 text-gold';
};

const AdminAuditLog = () => {
  const { data: auditLogs = [], isLoading } = useAuditLogs(100);

  if (isLoading) {
    return (
      <AppLayout requiredRole="admin">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="admin">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Revisjonslogg</h1>
          <p className="text-muted-foreground mt-1">
            Fullstendig sporbarhet over alle handlinger i systemet
          </p>
        </div>

        {auditLogs.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <ScrollText className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Ingen hendelser ennå</h3>
              <p className="text-muted-foreground">
                Når handlinger utføres i systemet, vil de bli logget her.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Siste hendelser</CardTitle>
              <CardDescription>
                {auditLogs.length} hendelser i loggen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {auditLogs.map((log) => {
                  const Icon = getActionIcon(log.action);
                  const colorClass = getActionColor(log.action);
                  
                  return (
                    <div 
                      key={log.id} 
                      className="flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors border-b border-border last:border-0"
                    >
                      <div className={`w-10 h-10 flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">
                            {getActionLabel(log.action)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(log.created_at), 'PPp', { locale: nb })}
                          </span>
                        </div>
                        <p className="text-sm font-medium">
                          {log.actor_name || 'Ukjent bruker'}
                        </p>
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                            {log.metadata.amount && (
                              <p>Beløp: {log.metadata.amount as number} coins</p>
                            )}
                            {log.metadata.description && (
                              <p>Beskrivelse: {log.metadata.description as string}</p>
                            )}
                            {log.metadata.reward_name && (
                              <p>Belønning: {log.metadata.reward_name as string}</p>
                            )}
                            {log.metadata.reason && (
                              <p>Grunn: {log.metadata.reason as string}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminAuditLog;