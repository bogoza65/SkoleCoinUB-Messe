import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useWallet, useTransactions } from '@/hooks/useWallet';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useClassroomWallet } from '@/hooks/useClassroomWallet';
import { JoinClassroomDialog } from '@/components/JoinClassroomDialog';
import { useState } from 'react';
import { Users, Target, Gift, TrendingUp, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Hook to get the classroom's goal reward
const useClassroomGoalReward = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();

  return useQuery({
    queryKey: ['classroom-goal-reward', classroomId],
    queryFn: async () => {
      if (isDemoMode || !classroomId) return null;

      // Get the classroom's goal_reward_id
      const { data: classroom, error: classError } = await supabase
        .from('classrooms')
        .select('goal_reward_id')
        .eq('id', classroomId)
        .maybeSingle();

      if (classError || !classroom?.goal_reward_id) return null;

      // Get the reward details
      const { data: reward, error: rewardError } = await supabase
        .from('rewards')
        .select('*')
        .eq('id', classroom.goal_reward_id)
        .maybeSingle();

      if (rewardError) return null;
      return reward;
    },
    enabled: !!classroomId && !!user,
  });
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: txLoading } = useTransactions();
  const { myClassroom, isLoadingMyClassroom } = useClassrooms();
  const [showJoinDialog, setShowJoinDialog] = useState(false);

  const classroomId = myClassroom?.classroom?.id;
  const { data: classroomWallet } = useClassroomWallet(classroomId);
  const { data: goalReward } = useClassroomGoalReward(classroomId);

  const treasuryBalance = classroomWallet?.balance || 0;
  const progressPercentage = goalReward
    ? Math.min((treasuryBalance / goalReward.cost) * 100, 100)
    : 0;
  const coinsNeeded = goalReward
    ? Math.max(goalReward.cost - treasuryBalance, 0)
    : 0;
  const canAfford = goalReward && treasuryBalance >= goalReward.cost;

  // Only show earned transactions (positive amounts)
  const earnedTransactions = transactions.filter(t => t.amount > 0);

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

        {/* Balance card */}
        <Card variant="gold" className="relative overflow-hidden bg-white border-gold/30">
          <CardContent className="p-8 relative bg-white">
            <div className="flex items-center gap-4">
              <CoinIcon size="lg" />
              <div className="balance-glow balance-glow-intense">
                <p className="text-sm font-medium text-muted-foreground mb-1">Din saldo</p>
                <p className="text-3xl font-bold text-gold-gradient">
                  {walletLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    wallet?.balance?.toLocaleString('nb-NO') || 0
                  )}
                </p>
                <p className="text-sm text-muted-foreground">SkoleCoin</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reward goal progress */}
        {myClassroom?.classroom && (
          <Card variant="gold" className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="w-5 h-5 text-gold" />
                Klassens mål
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {goalReward ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gold/10 flex items-center justify-center rounded-lg">
                        <Gift className="w-5 h-5 text-gold" />
                      </div>
                      <div>
                        <p className="font-semibold">{goalReward.name}</p>
                        {goalReward.description && (
                          <p className="text-sm text-muted-foreground">{goalReward.description}</p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 text-base px-3">
                      {goalReward.cost} coins
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Klassekasse</span>
                      <span className="font-medium">
                        {treasuryBalance} / {goalReward.cost} coins
                      </span>
                    </div>
                    <div className="relative">
                      <Progress value={progressPercentage} className="h-5" />
                      {canAfford && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -right-1 -top-1"
                        >
                          <Sparkles className="w-5 h-5 text-gold" />
                        </motion.div>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {progressPercentage.toFixed(0)}% fullført
                      </span>
                      {canAfford ? (
                        <Badge className="bg-success text-success-foreground">
                          🎉 Dere har nok coins!
                        </Badge>
                      ) : (
                        <span className="text-sm font-medium text-gold">
                          {coinsNeeded} coins igjen
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Gift className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">Ingen belønning valgt ennå</p>
                  <p className="text-sm">Læreren velger en belønning klassen jobber mot</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Transaction history */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-gold" />
              Mottatte SkoleCoin
            </CardTitle>
            <CardDescription>
              Historikk over coins du har fått
            </CardDescription>
          </CardHeader>
          <CardContent>
            {txLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : earnedTransactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CoinIcon size="lg" className="mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen coins mottatt ennå</p>
                <p className="text-sm">Coins vises her når læreren tildeler dem</p>
              </div>
            ) : (
              <div className="space-y-2">
                {earnedTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 bg-muted/50 border border-border hover:border-gold/20 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(tx.created_at), 'd. MMM yyyy', { locale: nb })}
                        </span>
                        {tx.awarder_name && (
                          <span className="text-xs text-muted-foreground">
                            fra {tx.awarder_name}
                          </span>
                        )}
                        {tx.category && (
                          <Badge variant="outline" className="text-xs">
                            {tx.category}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CoinValue value={tx.amount} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default StudentDashboard;
