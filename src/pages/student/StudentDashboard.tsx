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
import { useState, useEffect, useRef } from 'react';
import { Users, Target, Gift, TrendingUp, Loader2, Sparkles } from 'lucide-react';
import GoalCelebration from '@/components/GoalCelebration';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Hook to get the classroom's goal reward (from classroom_rewards table)
const useClassroomGoalReward = (classroomId?: string) => {
  const { user, isDemoMode } = useAuth();
  const queryClient = useQueryClient();

  // Realtime subscription for classroom goal changes
  useEffect(() => {
    if (!classroomId || isDemoMode) return;

    const channel = supabase
      .channel(`classroom-goal-${classroomId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'classrooms',
          filter: `id=eq.${classroomId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['classroom-goal-reward', classroomId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [classroomId, isDemoMode, queryClient]);

  // Realtime for classroom wallet changes
  useEffect(() => {
    if (!classroomId || isDemoMode) return;

    const channel = supabase
      .channel(`classroom-wallet-rt-${classroomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'classroom_wallets',
          filter: `classroom_id=eq.${classroomId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [classroomId, isDemoMode, queryClient]);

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

      // Get the reward details from classroom_rewards table
      const { data: reward, error: rewardError } = await supabase
        .from('classroom_rewards')
        .select('*')
        .eq('id', classroom.goal_reward_id)
        .maybeSingle();

      if (rewardError) return null;
      return reward;
    },
    enabled: !!classroomId && !!user,
    refetchInterval: 30000,
  });
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: txLoading } = useTransactions();
  const { myClassroom, isLoadingMyClassroom } = useClassrooms();
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const prevCanAffordRef = useRef<boolean | null>(null);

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

  // Trigger celebration when goal is reached (every page load)
  useEffect(() => {
    if (canAfford) {
      setShowCelebration(true);
    }
    if (canAfford !== undefined && canAfford !== null) {
      prevCanAffordRef.current = !!canAfford;
    }
  }, [canAfford]);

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
        <GoalCelebration
          show={showCelebration}
          rewardName={goalReward?.name || ''}
          onClose={() => setShowCelebration(false)}
        />

        {/* Reward goal progress - shown first */}
        {myClassroom?.classroom && (
          <Card variant="gold" className="overflow-hidden relative">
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
                  className="space-y-5"
                >
                  {/* Reward info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <motion.div 
                        className="w-12 h-12 bg-gold/10 flex items-center justify-center rounded-xl"
                        animate={canAfford ? { 
                          scale: [1, 1.1, 1],
                          rotate: [0, 5, -5, 0],
                        } : {}}
                        transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      >
                        <Gift className="w-6 h-6 text-gold" />
                      </motion.div>
                      <div>
                        <p className="font-bold text-lg">{goalReward.name}</p>
                        {goalReward.description && (
                          <p className="text-sm text-muted-foreground">{goalReward.description}</p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 text-base px-3 font-bold">
                      {goalReward.cost} coins
                    </Badge>
                  </div>

                  {/* Animated progress bar */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground font-medium">Klassekasse</span>
                      <motion.span 
                        className="font-bold text-foreground"
                        key={treasuryBalance}
                        initial={{ scale: 1.3, color: 'hsl(var(--gold))' }}
                        animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
                        transition={{ duration: 0.5 }}
                      >
                        {treasuryBalance} / {goalReward.cost} coins
                      </motion.span>
                    </div>
                    
                    {/* Custom animated progress */}
                    <div className="relative h-8 bg-muted/50 rounded-full overflow-hidden border border-border">
                      <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{
                          background: canAfford 
                            ? 'linear-gradient(90deg, hsl(var(--gold)), hsl(var(--gold) / 0.8), hsl(var(--gold)))' 
                            : 'linear-gradient(90deg, hsl(var(--gold) / 0.6), hsl(var(--gold)), hsl(var(--gold) / 0.8))',
                        }}
                        initial={{ width: '0%' }}
                        animate={{ width: `${progressPercentage}%` }}
                        transition={{ duration: 1.2, ease: 'easeOut' }}
                      />
                      {/* Shimmer effect */}
                      {progressPercentage > 5 && (
                        <motion.div
                          className="absolute inset-y-0 w-20 opacity-30"
                          style={{
                            background: 'linear-gradient(90deg, transparent, white, transparent)',
                          }}
                          animate={{ left: ['-20%', '120%'] }}
                          transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                        />
                      )}
                      {/* Percentage text inside bar */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.span 
                          className="text-xs font-bold drop-shadow-sm"
                          style={{ color: progressPercentage > 40 ? 'white' : 'hsl(var(--foreground))' }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.8 }}
                        >
                          {progressPercentage.toFixed(0)}%
                        </motion.span>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-center">
                      {canAfford ? (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                        >
                          <Badge className="bg-success text-success-foreground text-base px-4 py-1.5 gap-2">
                            <motion.span
                              animate={{ rotate: [0, 15, -15, 0] }}
                              transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
                            >
                              🎉
                            </motion.span>
                            Dere har nok coins!
                            <Sparkles className="w-4 h-4" />
                          </Badge>
                        </motion.div>
                      ) : (
                        <motion.div 
                          className="flex items-center gap-2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.5 }}
                        >
                          <CoinIcon size="sm" />
                          <span className="text-sm font-bold text-gold">
                            {coinsNeeded} coins igjen
                          </span>
                        </motion.div>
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

        {/* Balance card - shows classroom treasury balance */}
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
                    treasuryBalance.toLocaleString('nb-NO')
                  )}
                </p>
                <p className="text-sm text-muted-foreground">SkoleCoin</p>
              </div>
            </div>
          </CardContent>
        </Card>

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
