import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet, useTransactions } from '@/hooks/useWallet';
import { useRewards } from '@/hooks/useRewards';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useMyRedemptions } from '@/hooks/useRedemptions';
import { JoinClassroomDialog } from '@/components/JoinClassroomDialog';

import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Gift, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { data: wallet } = useWallet();
  const { data: transactions = [] } = useTransactions();
  const { data: rewards = [] } = useRewards();
  const { data: myRedemptions = [] } = useMyRedemptions();
  const { myClassroom, isLoadingMyClassroom } = useClassrooms();
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  
  const recentTransactions = transactions.slice(0, 3);
  const pendingRedemptions = myRedemptions.filter(r => r.status === 'pending');

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground drop-shadow-sm">
              Hei, {user?.name.split(' ')[0]}! 👋
            </h1>
            <p className="text-muted-foreground mt-1 drop-shadow-sm">
              Her er oversikten din for i dag.
            </p>
          </div>
          {/* Classroom info */}
          {!isLoadingMyClassroom && (
            <div>
              {myClassroom?.classroom ? (
                <Badge variant="outline" className="text-sm py-1.5 px-3 gap-2">
                  <Users className="w-4 h-4" />
                  {myClassroom.classroom.name}
                </Badge>
              ) : (
                <Button variant="outline" onClick={() => setShowJoinDialog(true)}>
                  <Users className="w-4 h-4 mr-2" />
                  Bli med i klasse
                </Button>
              )}
            </div>
          )}
        </div>

        <JoinClassroomDialog open={showJoinDialog} onOpenChange={setShowJoinDialog} />

        {/* Wallet card */}
        <Card variant="gold" className="relative overflow-hidden bg-white border-gold/30">
          <CardContent className="p-8 relative bg-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="balance-glow balance-glow-intense">
                <p className="text-sm font-medium text-muted-foreground mb-2">Din saldo</p>
                <div className="flex items-center gap-4">
                  <CoinIcon size="lg" />
                  <div>
                    <p className="text-3xl font-bold text-gold-gradient">
                      {wallet?.balance?.toLocaleString('nb-NO') || 0}
                    </p>
                    <p className="text-sm text-muted-foreground">SkoleCoin</p>
                  </div>
                </div>
              </div>
              <Button variant="hero" asChild>
                <Link to="/app/student/rewards" className="flex items-center gap-2">
                  <Gift className="w-5 h-5" />
                  Se belønninger
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent transactions */}
          <Card variant="elevated">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Siste transaksjoner</CardTitle>
                <CardDescription>Dine siste mottatte coins</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/app/student/wallet" className="flex items-center gap-1">
                  Se alle
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingUp className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>Ingen transaksjoner ennå</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-muted/50">
                      <div>
                        <p className="font-medium text-sm">{tx.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(tx.created_at), 'd. MMM', { locale: nb })}
                        </p>
                      </div>
                      <CoinValue value={tx.amount} size="sm" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pending redemptions */}
          <Card variant="elevated">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Ventende forespørsler</CardTitle>
                <CardDescription>Dine innløsninger som venter</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {pendingRedemptions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p>Ingen ventende forespørsler</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingRedemptions.map((req) => (
                    <div key={req.id} className="flex items-center justify-between p-3 bg-muted/50">
                      <div>
                        <p className="font-medium text-sm">{req.reward?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(req.created_at), 'd. MMM yyyy', { locale: nb })}
                        </p>
                      </div>
                      <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">Venter</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Featured rewards */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Populære belønninger</CardTitle>
            <CardDescription>Noe å spare til?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rewards.slice(0, 3).map((reward) => (
                <div key={reward.id} className="p-4 border border-border hover:border-gold/50 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-foreground">{reward.name}</h3>
                    <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">{reward.cost}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{reward.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

    </AppLayout>
  );
};

export default StudentDashboard;
