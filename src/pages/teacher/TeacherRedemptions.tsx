import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CoinValue } from '@/components/CoinIcon';
import { usePendingRedemptions, useApproveRedemption, useRejectRedemption } from '@/hooks/useRedemptions';
import { Check, X, Gift, Clock, Loader2 } from 'lucide-react';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

const TeacherRedemptions = () => {
  const { data: pendingRedemptions = [], isLoading } = usePendingRedemptions();
  const approveMutation = useApproveRedemption();
  const rejectMutation = useRejectRedemption();
  
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNotes, setRejectNotes] = useState('');

  const handleApprove = async (requestId: string) => {
    await approveMutation.mutateAsync(requestId);
  };

  const handleReject = async () => {
    if (!rejectingId) return;
    await rejectMutation.mutateAsync({ requestId: rejectingId, notes: rejectNotes });
    setRejectingId(null);
    setRejectNotes('');
  };

  if (isLoading) {
    return (
      <AppLayout requiredRole="teacher">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Belønningsforespørsler</h1>
          <p className="text-muted-foreground mt-1">
            Godkjenn eller avslå innløsningsforespørsler fra elever
          </p>
        </div>

        {pendingRedemptions.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Gift className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Ingen ventende forespørsler</h3>
              <p className="text-muted-foreground">
                Når elever løser inn belønninger, vil de dukke opp her for godkjenning.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingRedemptions.map((req) => (
              <Card key={req.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gold/10 flex items-center justify-center flex-shrink-0">
                        <Clock className="w-6 h-6 text-gold" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">{req.student?.name || 'Ukjent elev'}</span>
                          <Badge variant="pending">Venter</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {req.student?.email}
                        </p>
                        <div className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-gold" />
                          <span className="font-medium">{req.reward?.name}</span>
                          <CoinValue value={req.reward?.cost || 0} size="sm" />
                        </div>
                        {req.reward?.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {req.reward.description}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 sm:flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setRejectingId(req.id)}
                        disabled={rejectMutation.isPending}
                      >
                        <X className="w-4 h-4" />
                        Avslå
                      </Button>
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => handleApprove(req.id)}
                        disabled={approveMutation.isPending}
                      >
                        {approveMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        Godkjenn
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Reject dialog */}
      <Dialog open={!!rejectingId} onOpenChange={() => setRejectingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Avslå forespørsel</DialogTitle>
            <DialogDescription>
              Du kan legge til en kommentar til eleven om hvorfor forespørselen avslås.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Textarea
              placeholder="Valgfri kommentar..."
              value={rejectNotes}
              onChange={(e) => setRejectNotes(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectingId(null)}>
              Avbryt
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleReject}
              disabled={rejectMutation.isPending}
            >
              {rejectMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Avslår...
                </>
              ) : (
                'Avslå forespørsel'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default TeacherRedemptions;