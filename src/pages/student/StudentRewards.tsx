import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CoinValue } from '@/components/CoinIcon';
import { useWallet } from '@/hooks/useWallet';
import { useRewards } from '@/hooks/useRewards';
import { useMyRedemptions, useRedeemReward } from '@/hooks/useRedemptions';
import { Gift, ShoppingCart, Check, X, Clock, Loader2, Send, Eye, CheckCircle, Archive } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { showChildFriendlyError } from '@/components/ErrorModal';

interface SelectedReward {
  id: string;
  name: string;
  description: string | null;
  cost: number;
}

// Status timeline component - now supports used status
const RedemptionTimeline = ({ status, isUsed }: { status: 'pending' | 'approved' | 'rejected'; isUsed: boolean }) => {
  const steps = [
    { key: 'sent', label: 'Sendt', icon: Send },
    { key: 'waiting', label: 'Venter på lærer', icon: Clock },
    { key: 'approved', label: 'Godkjent', icon: CheckCircle },
    { key: 'active', label: 'Bevis aktivt', icon: Eye },
    { key: 'used', label: 'Brukt', icon: Archive },
  ];

  const getStepStatus = (stepKey: string) => {
    if (status === 'rejected') {
      if (stepKey === 'sent') return 'complete';
      if (stepKey === 'waiting') return 'rejected';
      return 'pending';
    }
    if (status === 'pending') {
      if (stepKey === 'sent') return 'complete';
      if (stepKey === 'waiting') return 'current';
      return 'pending';
    }
    if (status === 'approved') {
      if (isUsed) {
        // All steps complete when used
        return 'complete';
      } else {
        // Only up to 'active' is complete
        if (stepKey === 'used') return 'pending';
        return 'complete';
      }
    }
    return 'pending';
  };

  return (
    <div className="flex items-center justify-between py-2">
      {steps.map((step, index) => {
        const stepStatus = getStepStatus(step.key);
        const Icon = step.icon;
        
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                stepStatus === 'complete' ? 'bg-success text-success-foreground' :
                stepStatus === 'current' ? 'bg-gold text-black' :
                stepStatus === 'rejected' ? 'bg-destructive text-destructive-foreground' :
                'bg-muted text-muted-foreground'
              }`}>
                {stepStatus === 'complete' ? (
                  <Check className="w-4 h-4" />
                ) : stepStatus === 'rejected' ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>
              <span className={`text-[10px] mt-1 text-center max-w-[50px] ${
                stepStatus === 'complete' ? 'text-success font-medium' :
                stepStatus === 'current' ? 'text-gold font-medium' :
                stepStatus === 'rejected' ? 'text-destructive font-medium' :
                'text-muted-foreground'
              }`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-6 h-0.5 mx-0.5 ${
                getStepStatus(steps[index + 1].key) === 'complete' || stepStatus === 'complete' ? 'bg-success' :
                'bg-muted'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

const StudentRewards = () => {
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: rewards = [], isLoading: rewardsLoading } = useRewards();
  const { data: myRedemptions = [], isLoading: redemptionsLoading } = useMyRedemptions();
  const redeemMutation = useRedeemReward();
  
  const [selectedReward, setSelectedReward] = useState<SelectedReward | null>(null);

  const handleRedeem = async () => {
    if (!selectedReward) return;
    
    try {
      await redeemMutation.mutateAsync(selectedReward.id);
      setSelectedReward(null);
    } catch (error) {
      if (error instanceof Error) {
        const msg = error.message.toLowerCase();
        if (msg.includes('not enough') || msg.includes('ikke nok') || msg.includes('insufficient')) {
          showChildFriendlyError('not_enough_coins');
        } else if (msg.includes('already have a pending') || msg.includes('duplicate')) {
          showChildFriendlyError('duplicate_pending_request');
        } else if (msg.includes('out of stock')) {
          showChildFriendlyError('reward_out_of_stock');
        } else {
          showChildFriendlyError('generic_error', error.message);
        }
      }
    }
  };

  const canAfford = (cost: number) => (wallet?.balance || 0) >= cost;

  const isLoading = walletLoading || rewardsLoading || redemptionsLoading;

  if (isLoading) {
    return (
      <AppLayout requiredRole="student">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-8">
        {/* Header with balance */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Belønninger</h1>
            <p className="text-muted-foreground mt-1">
              Bruk dine SkoleCoin på kule belønninger! 🎁
            </p>
          </div>
          <Card variant="gold" className="sm:w-auto bg-white border-gold/30">
            <CardContent className="p-4 flex items-center gap-3 bg-white rounded-lg">
              <span className="text-sm text-muted-foreground">Din saldo:</span>
              <CoinValue value={wallet?.balance || 0} size="md" />
            </CardContent>
          </Card>
        </div>

        {/* Rewards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards.map((reward) => {
            const affordable = canAfford(reward.cost);
            const hasStock = reward.stock === null || reward.stock > 0;
            const canRedeem = affordable && hasStock;
            
            return (
              <Card 
                key={reward.id} 
                variant={canRedeem ? 'interactive' : 'default'}
                className={!canRedeem ? 'opacity-60' : ''}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 bg-gold/10 flex items-center justify-center mb-3">
                      <Gift className="w-6 h-6 text-gold" />
                    </div>
                    <Badge variant="goldSolid" className="text-base px-3 py-1">
                      {reward.cost}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{reward.name}</CardTitle>
                  <CardDescription>{reward.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    {reward.stock !== null && (
                      <span className="text-xs text-muted-foreground">
                        {reward.stock} igjen
                      </span>
                    )}
                    <Button 
                      variant={canRedeem ? 'gold' : 'outline'}
                      size="sm"
                      className="ml-auto"
                      disabled={!canRedeem}
                      onClick={() => setSelectedReward(reward)}
                    >
                      {!hasStock ? (
                        'Utsolgt'
                      ) : canRedeem ? (
                        <>
                          <ShoppingCart className="w-4 h-4" />
                          Løs inn
                        </>
                      ) : (
                        'Ikke nok coins'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* My redemptions with status timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Mine forespørsler</CardTitle>
            <CardDescription>Se hvordan det går med belønningene dine</CardDescription>
          </CardHeader>
          <CardContent>
            {myRedemptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Gift className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="font-medium">Du har ingen forespørsler ennå</p>
                <p className="text-sm">Løs inn en belønning for å se den her!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myRedemptions.map((req, index) => {
                  const isUsed = !!req.used_at;
                  // Calculate queue position for pending requests
                  const queuePosition = req.status === 'pending' 
                    ? myRedemptions.filter((r, i) => r.status === 'pending' && i < index).length + 1
                    : null;
                  
                  return (
                    <div 
                      key={req.id} 
                      className={`p-4 border rounded-lg ${
                        isUsed ? 'border-muted bg-muted/30 opacity-60' : 'border-border'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 flex items-center justify-center rounded-lg ${
                            isUsed ? 'bg-muted' :
                            req.status === 'approved' ? 'bg-success/10' :
                            req.status === 'rejected' ? 'bg-destructive/10' : 'bg-gold/10'
                          }`}>
                            <Gift className={`w-5 h-5 ${
                              isUsed ? 'text-muted-foreground' :
                              req.status === 'approved' ? 'text-success' :
                              req.status === 'rejected' ? 'text-destructive' : 'text-gold'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className={`font-medium ${isUsed ? 'text-muted-foreground' : ''}`}>
                                {req.reward?.name}
                              </p>
                              {queuePosition !== null && (
                                <Badge variant="outline" className="text-xs bg-gold/10 text-gold border-gold/30">
                                  #{queuePosition} i køen
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(req.created_at), 'd. MMM yyyy', { locale: nb })}
                            </p>
                          </div>
                        </div>
                        <CoinValue value={req.reward?.cost || 0} size="sm" />
                      </div>
                      
                      {/* Status timeline */}
                      <RedemptionTimeline status={req.status} isUsed={isUsed} />
                      
                      {req.status === 'rejected' && req.notes && (
                        <div className="mt-3 p-2 bg-destructive/10 rounded-lg">
                          <p className="text-sm text-destructive">
                            Lærerens melding: {req.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation dialog */}
      <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Vil du løse inn denne belønningen?</DialogTitle>
            <DialogDescription>
              Læreren må godkjenne forespørselen din først.
            </DialogDescription>
          </DialogHeader>
          {selectedReward && (
            <div className="py-4">
              <div className="flex items-center justify-between p-4 bg-muted/50 mb-4 rounded-lg">
                <div>
                  <p className="font-semibold">{selectedReward.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedReward.description}</p>
                </div>
                <Badge variant="goldSolid" className="text-lg px-4 py-2">
                  {selectedReward.cost}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Når du trykker "Ja, løs inn" blir forespørselen sendt til læreren. 
                Coinsene trekkes først når læreren godkjenner.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)}>
              Nei, avbryt
            </Button>
            <Button 
              variant="gold" 
              onClick={handleRedeem}
              disabled={redeemMutation.isPending}
            >
              {redeemMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sender...
                </>
              ) : (
                'Ja, løs inn! 🎉'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default StudentRewards;