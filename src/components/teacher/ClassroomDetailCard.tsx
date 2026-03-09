import { useState } from 'react';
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
  Users, 
  Coins, 
  TrendingUp, 
  Gift,
  Target,
  ArrowLeft,
  Loader2,
  Sparkles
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

export const ClassroomDetailCard = ({ classroom, onBack }: ClassroomDetailCardProps) => {
  const { data: wallet, isLoading: walletLoading } = useClassroomWallet(classroom.id);
  const { data: rewards = [], isLoading: rewardsLoading } = useClassroomRewards(classroom.id);
  const [selectedRewardId, setSelectedRewardId] = useState<string>('');

  const selectedReward = rewards.find(r => r.id === selectedRewardId);
  const treasuryBalance = wallet?.balance || 0;
  const progressPercentage = selectedReward 
    ? Math.min((treasuryBalance / selectedReward.cost) * 100, 100)
    : 0;
  const coinsNeeded = selectedReward 
    ? Math.max(selectedReward.cost - treasuryBalance, 0)
    : 0;
  const canAfford = selectedReward && treasuryBalance >= selectedReward.cost;

  const isLoading = walletLoading || rewardsLoading;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Header with back button */}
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
                  {rewards.length === 0 ? (
                    <div className="p-3 text-sm text-muted-foreground text-center">
                      Ingen belønninger opprettet ennå
                    </div>
                  ) : (
                    rewards.map((reward) => (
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
                <p className="text-xl font-bold text-foreground">{rewards.length}</p>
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
      {rewards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Gift className="w-5 h-5 text-gold" />
              Tilgjengelige klassebelønninger
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {rewards.map((reward) => (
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
