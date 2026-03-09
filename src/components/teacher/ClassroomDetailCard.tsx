import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useClassroomWallet } from '@/hooks/useClassroomWallet';
import { useClassroomRewards, ClassroomReward } from '@/hooks/useClassroomRewards';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/contexts/AuthContext';

import { supabase } from '@/integrations/supabase/client';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  Coins, 
  TrendingUp, 
  Gift,
  Target,
  ArrowLeft,
  Loader2,
  Sparkles,
  Save,
  RotateCcw
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ClassroomWithStudents {
  id: string;
  name: string;
  classCode: string | null;
  students: { id: string; name: string; balance: number }[];
}

interface ClassroomDetailCardProps {
  classroom: ClassroomWithStudents;
  onBack: () => void;
}

// Hook to get current goal reward id from classrooms table
const useClassroomGoalRewardId = (classroomId: string) => {
  return useQuery({
    queryKey: ['classroom-goal', classroomId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('classrooms')
        .select('goal_reward_id')
        .eq('id', classroomId)
        .maybeSingle();
      if (error) throw error;
      return data?.goal_reward_id || null;
    },
  });
};

export const ClassroomDetailCard = ({ classroom, onBack }: ClassroomDetailCardProps) => {
  const { data: wallet, isLoading: walletLoading } = useClassroomWallet(classroom.id);
  const { data: classroomRewards = [], isLoading: rewardsLoading } = useClassroomRewards(classroom.id);
  const { data: savedGoalId } = useClassroomGoalRewardId(classroom.id);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedRewardId, setSelectedRewardId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const isAdmin = user?.role === 'admin';

  const handleResetCoins = async () => {
    setResetting(true);
    try {
      const { error } = await supabase.rpc('reset_classroom_coins', {
        p_classroom_id: classroom.id,
      });
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['all-classroom-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['classrooms'] });
      toast({ title: 'Coins nullstilt', description: 'Alle coins for denne klassen er nullstilt.' });
    } catch (err: any) {
      toast({ title: 'Kunne ikke nullstille', description: err.message, variant: 'destructive' });
    } finally {
      setResetting(false);
    }
  };

  // Only use classroom-specific rewards
  const allRewards = classroomRewards.map(r => ({ id: r.id, name: r.name, cost: r.cost, description: r.description }));

  // Set initial selected reward from saved goal
  useEffect(() => {
    if (savedGoalId && !selectedRewardId) {
      setSelectedRewardId(savedGoalId);
    }
  }, [savedGoalId]);

  const selectedReward = allRewards.find(r => r.id === selectedRewardId);
  const treasuryBalance = wallet?.balance || 0;
  const progressPercentage = selectedReward 
    ? Math.min((treasuryBalance / selectedReward.cost) * 100, 100)
    : 0;
  const coinsNeeded = selectedReward 
    ? Math.max(selectedReward.cost - treasuryBalance, 0)
    : 0;
  const canAfford = selectedReward && treasuryBalance >= selectedReward.cost;
  const hasUnsavedGoal = selectedRewardId !== (savedGoalId || '');

  const handleSaveGoal = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('classrooms')
        .update({ goal_reward_id: selectedRewardId || null })
        .eq('id', classroom.id);
      if (error) throw error;
      queryClient.invalidateQueries({ queryKey: ['classroom-goal', classroom.id] });
      queryClient.invalidateQueries({ queryKey: ['classroom-goal-reward'] });
      toast({ title: 'Mål oppdatert', description: 'Elevene kan nå se det nye målet.' });
    } catch (err: any) {
      toast({ title: 'Kunne ikke lagre mål', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleRedeemGoal = async () => {
    if (!selectedRewardId || !canAfford) return;
    setRedeeming(true);
    try {
      const { error } = await supabase.rpc('redeem_classroom_class_reward', {
        p_classroom_id: classroom.id,
        p_reward_id: selectedRewardId,
      });
      if (error) throw error;
      
      // Clear the goal after redemption
      await supabase
        .from('classrooms')
        .update({ goal_reward_id: null })
        .eq('id', classroom.id);
      
      setSelectedRewardId('');
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['all-classroom-wallets'] });
      queryClient.invalidateQueries({ queryKey: ['classroom-goal', classroom.id] });
      queryClient.invalidateQueries({ queryKey: ['classroom-goal-reward'] });
      queryClient.invalidateQueries({ queryKey: ['classroom-rewards'] });
      toast({ title: '🎉 Belønning innløst!', description: `${selectedReward?.name} er innløst og coins er trukket fra klassekassen.` });
    } catch (err: any) {
      toast({ title: 'Kunne ikke løse inn', description: err.message, variant: 'destructive' });
    } finally {
      setRedeeming(false);
    }
  };

  const isLoading = walletLoading || rewardsLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Tilbake
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{classroom.name}</h2>
            {classroom.classCode && (
              <Badge variant="outline" className="mt-1 bg-gold/10 text-gold border-gold/30">
                Kode: {classroom.classCode}
              </Badge>
            )}
          </div>
        </div>
        {isAdmin && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={resetting}>
                {resetting ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <RotateCcw className="w-4 h-4 mr-1" />}
                Nullstill coins
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Nullstill alle coins?</AlertDialogTitle>
                <AlertDialogDescription>
                  Dette vil nullstille klassekassen og alle elevenes coins i {classroom.name}. Alle transaksjoner og innløsninger slettes. Denne handlingen kan ikke angres.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Avbryt</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetCoins} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Nullstill
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {/* Reward Progress Section */}
      <Card variant="gold" className="overflow-hidden">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Target className="w-5 h-5 text-gold" />
            Mål for klassekassen
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Reward selector */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground mb-2 block">
                Velg en belønning å jobbe mot
              </label>
              <Select value={selectedRewardId} onValueChange={setSelectedRewardId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Velg belønning..." />
                </SelectTrigger>
                <SelectContent>
                  {allRewards.length === 0 ? (
                    <div className="p-3 text-sm text-muted-foreground text-center">
                      Ingen belønninger opprettet ennå
                    </div>
                  ) : (
                    allRewards.map((reward) => (
                      <SelectItem key={reward.id} value={reward.id}>
                        <span className="flex items-center gap-2">
                          <Gift className="w-4 h-4 text-gold" />
                          {reward.name} ({reward.cost} coins)
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
            {hasUnsavedGoal && selectedRewardId && (
              <div className="flex items-end">
                <Button variant="gold" size="sm" onClick={handleSaveGoal} disabled={saving}>
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
                  Sett som mål
                </Button>
              </div>
            )}
          </div>

          {/* Progress bar */}
          {selectedReward ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Fremgang</span>
                <span className="font-medium">
                  {treasuryBalance} / {selectedReward.cost} coins
                </span>
              </div>
              <div className="relative">
                <Progress value={progressPercentage} className="h-4" />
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
                  <div className="flex items-center justify-between">
                    <Badge className="bg-success text-success-foreground">
                      🎉 Dere har nok coins!
                    </Badge>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="gold" size="sm" disabled={redeeming} className="gap-2">
                          {redeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gift className="w-4 h-4" />}
                          Løs inn belønning
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Løs inn «{selectedReward?.name}»?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Dette trekker {selectedReward?.cost} coins fra klassekassen og gir klassen belønningen. Denne handlingen kan ikke angres.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Avbryt</AlertDialogCancel>
                          <AlertDialogAction onClick={handleRedeemGoal}>
                            Løs inn
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ) : (
                  <span className="text-sm font-medium text-gold">
                    {coinsNeeded} coins igjen
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              <Gift className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Velg en belønning for å se fremgang</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Treasury Balance */}
        <Card variant="elevated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/10 flex items-center justify-center">
                <CoinIcon size="sm" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Klassekasse</p>
                <p className="text-xl font-bold text-gold">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : treasuryBalance.toLocaleString('nb-NO')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Earned */}
        <Card variant="elevated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Totalt tjent</p>
                <p className="text-xl font-bold text-foreground">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (wallet?.total_earned || 0).toLocaleString('nb-NO')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Students */}
        <Card variant="elevated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Elever</p>
                <p className="text-xl font-bold text-foreground">{classroom.students.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rewards */}
        <Card variant="elevated">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gold/10 flex items-center justify-center">
                <Gift className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Belønninger</p>
                <p className="text-xl font-bold text-foreground">{allRewards.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Elever i klassen
          </CardTitle>
        </CardHeader>
        <CardContent>
          {classroom.students.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>Ingen elever i denne klassen ennå</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {classroom.students.map((student) => (
                <div 
                  key={student.id}
                  className="flex items-center justify-between p-3 bg-muted/50 border border-border"
                >
                  <span className="font-medium text-sm">{student.name}</span>
                  <CoinValue value={student.balance} size="sm" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Rewards */}
      {allRewards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Gift className="w-5 h-5 text-gold" />
              Tilgjengelige belønninger
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allRewards.map((reward) => (
                <div 
                  key={reward.id}
                  className={`p-4 border transition-colors ${
                    treasuryBalance >= reward.cost 
                      ? 'border-success/50 bg-success/5' 
                      : 'border-border'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm">{reward.name}</h4>
                    <CoinValue value={reward.cost} size="sm" />
                  </div>
                  {reward.description && (
                    <p className="text-xs text-muted-foreground">{reward.description}</p>
                  )}
                  {treasuryBalance >= reward.cost && (
                    <Badge className="mt-2 bg-success/10 text-success border-success/30" variant="outline">
                      ✓ Har råd
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
};
