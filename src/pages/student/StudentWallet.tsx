import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CoinIcon } from '@/components/CoinIcon';
import { useWallet, useTransactions } from '@/hooks/useWallet';
import { useMyRedemptions } from '@/hooks/useRedemptions';
import { TrendingUp, TrendingDown, Gift, Eye, Clock, CheckCircle, Archive } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';
import { RewardTicket } from '@/components/RewardTicket';

interface SelectedReward {
  name: string;
  description: string | null;
  cost: number;
  approvedAt: string;
}

const StudentWallet = () => {
  const { data: wallet } = useWallet();
  const { data: transactions = [] } = useTransactions();
  const { data: myRedemptions = [] } = useMyRedemptions();
  const [selectedReward, setSelectedReward] = useState<SelectedReward | null>(null);

  // Filter redemptions by status
  const activeRedemptions = myRedemptions.filter(r => r.status === 'approved' && !r.used_at);
  const usedRedemptions = myRedemptions.filter(r => r.status === 'approved' && r.used_at);

  // Calculate stats from real transactions
  const totalEarned = wallet?.total_earned || 0;
  const thisMonthTransactions = transactions.filter(tx => {
    const now = new Date();
    const txDate = new Date(tx.created_at);
    return txDate.getMonth() === now.getMonth() && txDate.getFullYear() === now.getFullYear();
  });
  const thisMonthEarned = thisMonthTransactions.reduce((sum, tx) => sum + (tx.amount > 0 ? tx.amount : 0), 0);

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Min Lommebok</h1>
          <p className="text-muted-foreground mt-1">
            Her kan du se alle dine SkoleCoin og belønninger
          </p>
        </div>

        {/* Main balance card */}
        <Card variant="gold" className="relative overflow-hidden bg-white border-gold/30">
          <CardContent className="p-6 relative text-center bg-white">
            <div className="balance-glow balance-glow-intense mx-auto max-w-md">
              <p className="text-sm font-medium text-muted-foreground mb-3">Din saldo</p>
              <div className="flex items-center justify-center gap-4 mb-2">
                <CoinIcon size="xl" />
                <p className="text-4xl font-bold text-gold-gradient">
                  {wallet?.balance?.toLocaleString('nb-NO') || 0}
                </p>
              </div>
              <p className="text-muted-foreground">SkoleCoin</p>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 gap-6">
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Alt du har tjent</p>
                  <p className="text-2xl font-bold text-foreground">{totalEarned.toLocaleString('nb-NO')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gold/10 flex items-center justify-center">
                  <CoinIcon size="md" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Denne måneden</p>
                  <p className="text-2xl font-bold text-foreground">{thisMonthEarned.toLocaleString('nb-NO')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* My Rewards section with tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-gold" />
              Mine belønninger
            </CardTitle>
            <CardDescription>Dine innløste belønninger</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="active" className="space-y-4">
              <TabsList>
                <TabsTrigger value="active" className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Aktive
                  {activeRedemptions.length > 0 && (
                    <Badge className="ml-1 bg-gold text-black">{activeRedemptions.length}</Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="archive" className="flex items-center gap-2">
                  <Archive className="w-4 h-4" />
                  Arkiv
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active">
                {activeRedemptions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Gift className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">Ingen aktive belønninger</p>
                    <p className="text-sm">Når læreren godkjenner belønningene dine, kommer de hit!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeRedemptions.map((redemption) => (
                      <div 
                        key={redemption.id} 
                        className="flex items-center justify-between p-4 border border-gold/30 bg-gold/5 hover:bg-gold/10 transition-colors rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-gold/20 flex items-center justify-center rounded-lg">
                            <Gift className="w-5 h-5 text-gold" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{redemption.reward?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Godkjent {redemption.reviewed_at ? format(new Date(redemption.reviewed_at), 'd. MMM yyyy', { locale: nb }) : ''}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="gold"
                          size="sm"
                          onClick={() => setSelectedReward({
                            name: redemption.reward?.name || '',
                            description: redemption.reward?.description || null,
                            cost: redemption.reward?.cost || 0,
                            approvedAt: redemption.reviewed_at || redemption.created_at,
                          })}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Vis bevis
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="archive">
                {usedRedemptions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Archive className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">Arkivet er tomt</p>
                    <p className="text-sm">Brukte belønninger havner her.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {usedRedemptions.map((redemption) => (
                      <div 
                        key={redemption.id} 
                        className="flex items-center justify-between p-4 border border-border bg-muted/30 rounded-lg opacity-75"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-muted flex items-center justify-center rounded-lg">
                            <Gift className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{redemption.reward?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Brukt {redemption.used_at ? format(new Date(redemption.used_at), 'd. MMM yyyy', { locale: nb }) : ''}
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-muted-foreground">
                          Brukt
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Transaction history */}
        <Card>
          <CardHeader>
            <CardTitle>Historikk</CardTitle>
            <CardDescription>Alle dine SkoleCoin-bevegelser</CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CoinIcon size="lg" className="mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen historikk ennå</p>
                <p className="text-sm">Når du får SkoleCoin, vises de her!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    className="flex items-center justify-between p-4 border border-border hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 flex items-center justify-center ${tx.amount > 0 ? 'bg-success/10' : 'bg-destructive/10'}`}>
                        {tx.amount > 0 ? (
                          <TrendingUp className="w-5 h-5 text-success" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-destructive" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{tx.description}</p>
                        <p className="text-sm text-muted-foreground">
                          {tx.awarder_name ? `Fra ${tx.awarder_name} • ` : ''}{format(new Date(tx.created_at), 'd. MMM yyyy', { locale: nb })}
                        </p>
                      </div>
                    </div>
                    <div className={`text-lg font-bold ${tx.amount > 0 ? 'text-success' : 'text-destructive'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString('nb-NO')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reward Ticket Dialog */}
      {selectedReward && (
        <RewardTicket
          isOpen={!!selectedReward}
          onClose={() => setSelectedReward(null)}
          reward={selectedReward}
        />
      )}
    </AppLayout>
  );
};

export default StudentWallet;