import { useState, useSyncExternalStore, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useStudents } from '@/hooks/useStudents';
import { useMyRedemptions } from '@/hooks/useRedemptions';
import { useMarkRedemptionUsed } from '@/hooks/useMarkRedemptionUsed';
import { RewardTicket } from '@/components/RewardTicket';
import { FridaStudentSummary } from '@/components/FridaStudentSummary';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  Users, 
  ChevronLeft, 
  Search, 
  Gift, 
  Coins, 
  History,
  Calendar,
  Loader2,
  TrendingUp,
  Eye,
  CheckCircle,
  Archive,
  MinusCircle
} from 'lucide-react';
import { format, startOfWeek, endOfWeek, subWeeks, isWithinInterval } from 'date-fns';
import { nb } from 'date-fns/locale';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { getDemoTransactions, getDemoRedemptions, getDemoClassroomWallets, subscribeToDemoStore } from '@/lib/demoStore';
import { toast } from 'sonner';

interface SelectedStudent {
  id: string;
  name: string;
  email: string;
  balance: number;
  totalEarned: number;
}

interface SelectedReward {
  name: string;
  description: string | null;
  cost: number;
  approvedAt: string;
}

const AdminStudents = () => {
  const { isDemoMode } = useAuth();
  const queryClient = useQueryClient();
  const [selectedClassroom, setSelectedClassroom] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<SelectedStudent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReward, setSelectedReward] = useState<SelectedReward | null>(null);
  
  // Withdraw coins state
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [withdrawReason, setWithdrawReason] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const { data: students = [], isLoading: studentsLoading } = useStudents(selectedClassroom || undefined);
  const markUsedMutation = useMarkRedemptionUsed();

  // Reactive demo classroom wallets
  const getDemoWalletsSnapshot = useCallback(() => getDemoClassroomWallets(), []);
  const demoClassroomWallets = useSyncExternalStore(subscribeToDemoStore, getDemoWalletsSnapshot, getDemoWalletsSnapshot);

  // Fetch all classroom wallets
  const { data: classroomWallets = [] } = useQuery({
    queryKey: ['all-classroom-wallets', classrooms.map(c => c.id), isDemoMode ? demoClassroomWallets : null],
    queryFn: async () => {
      if (isDemoMode) {
        return demoClassroomWallets;
      }

      const classroomIds = classrooms.map(c => c.id);
      if (classroomIds.length === 0) return [];

      const { data, error } = await supabase
        .from('classroom_wallets')
        .select('classroom_id, balance')
        .in('classroom_id', classroomIds);

      if (error) throw error;
      return data || [];
    },
    enabled: classrooms.length > 0,
  });

  // Fetch student-specific data when a student is selected
  const { data: studentTransactions = [] } = useQuery({
    queryKey: ['student-transactions', selectedStudent?.id],
    queryFn: async () => {
      if (!selectedStudent) return [];
      
      if (isDemoMode) {
        return getDemoTransactions().filter(t => 
          t.wallet_id.includes(selectedStudent.id) || selectedStudent.id === 'demo-student-1'
        );
      }

      const { data: wallet } = await supabase
        .from('wallets')
        .select('id')
        .eq('user_id', selectedStudent.id)
        .single();

      if (!wallet) return [];

      const { data, error } = await supabase
        .from('coin_transactions')
        .select('*')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedStudent,
  });

  const { data: studentRedemptions = [] } = useQuery({
    queryKey: ['student-redemptions', selectedStudent?.id],
    queryFn: async () => {
      if (!selectedStudent) return [];
      
      if (isDemoMode) {
        return getDemoRedemptions().filter(r => r.student_id === selectedStudent.id);
      }

      const { data, error } = await supabase
        .from('redemption_requests')
        .select(`
          *,
          reward:rewards(id, name, cost, description)
        `)
        .eq('student_id', selectedStudent.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!selectedStudent,
  });

  const filteredStudents = students.filter(
    s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedClassroomData = classrooms.find(c => c.id === selectedClassroom);

  // Group students by classroom for class overview
  const classroomWalletMap = new Map(classroomWallets.map(w => [w.classroom_id, w.balance]));
  
  const studentsByClassroom = classrooms.map(classroom => ({
    ...classroom,
    students: students.filter(s => s.classroomId === classroom.id),
    classroomWalletBalance: classroomWalletMap.get(classroom.id) || 0,
  }));

  // Calculate weekly earnings
  const getWeeklyEarnings = () => {
    const weeks = [];
    const now = new Date();
    
    for (let i = 0; i < 4; i++) {
      const weekStart = startOfWeek(subWeeks(now, i), { locale: nb });
      const weekEnd = endOfWeek(subWeeks(now, i), { locale: nb });
      
      const weekEarnings = studentTransactions
        .filter(t => t.amount > 0 && isWithinInterval(new Date(t.created_at), { start: weekStart, end: weekEnd }))
        .reduce((sum, t) => sum + t.amount, 0);
      
      weeks.push({
        label: i === 0 ? 'Denne uken' : i === 1 ? 'Forrige uke' : `${i} uker siden`,
        start: format(weekStart, 'd. MMM', { locale: nb }),
        end: format(weekEnd, 'd. MMM', { locale: nb }),
        earned: weekEarnings,
      });
    }
    
    return weeks;
  };

  // Filter redemptions
  const activeRedemptions = studentRedemptions.filter((r: any) => r.status === 'approved' && !r.used_at);
  const archivedRedemptions = studentRedemptions.filter((r: any) => r.status === 'approved' && r.used_at);

  const handleMarkAsUsed = async (redemptionId: string) => {
    await markUsedMutation.mutateAsync(redemptionId);
  };

  const handleWithdrawCoins = async () => {
    if (!selectedStudent || withdrawAmount <= 0 || !withdrawReason.trim()) {
      toast.error('Fyll ut alle felt');
      return;
    }

    if (withdrawAmount > selectedStudent.balance) {
      toast.error('Kan ikke trekke mer enn saldoen');
      return;
    }

    setIsWithdrawing(true);
    try {
      if (isDemoMode) {
        toast.success('Coins trukket tilbake (demo-modus)');
      } else {
        // Get wallet
        const { data: wallet } = await supabase
          .from('wallets')
          .select('id, balance')
          .eq('user_id', selectedStudent.id)
          .single();

        if (!wallet) throw new Error('Lommebok ikke funnet');

        // Create negative transaction
        const { error: txError } = await supabase
          .from('coin_transactions')
          .insert({
            wallet_id: wallet.id,
            amount: -withdrawAmount,
            type: 'spent',
            description: `Tilbaketrekking: ${withdrawReason}`,
            category: 'withdrawal',
          });

        if (txError) throw txError;

        // Update wallet balance
        const { error: walletError } = await supabase
          .from('wallets')
          .update({ 
            balance: wallet.balance - withdrawAmount,
            total_spent: wallet.balance - withdrawAmount >= 0 ? withdrawAmount : 0
          })
          .eq('id', wallet.id);

        if (walletError) throw walletError;

        toast.success(`${withdrawAmount} coins trukket tilbake fra ${selectedStudent.name}`);
      }

      // Update local state
      setSelectedStudent({
        ...selectedStudent,
        balance: selectedStudent.balance - withdrawAmount,
      });

      queryClient.invalidateQueries({ queryKey: ['students'] });
      queryClient.invalidateQueries({ queryKey: ['student-transactions', selectedStudent.id] });
      
      setShowWithdrawDialog(false);
      setWithdrawAmount(0);
      setWithdrawReason('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke trekke tilbake coins');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const isLoading = classroomsLoading || studentsLoading;

  // Student detail view
  if (selectedStudent) {
    return (
      <AppLayout requiredRole="admin">
        <div className="space-y-6">
          {/* Back navigation */}
          <button 
            onClick={() => setSelectedStudent(null)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Tilbake til {selectedClassroomData?.name || 'klassen'}
          </button>

          {/* Student header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gold/10 flex items-center justify-center font-bold text-gold text-2xl rounded-lg">
                {selectedStudent.name.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{selectedStudent.name}</h1>
                <p className="text-muted-foreground">{selectedStudent.email}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowWithdrawDialog(true)}
              className="text-destructive border-destructive/30 hover:bg-destructive/10"
            >
              <MinusCircle className="w-4 h-4 mr-2" />
              Trekk tilbake coins
            </Button>
          </div>

          {/* Frida AI Summary */}
          <FridaStudentSummary
            studentName={selectedStudent.name}
            transactions={studentTransactions}
            redemptions={studentRedemptions}
            balance={selectedStudent.balance}
          />

          {/* Tabs */}
          <Tabs defaultValue="rewards" className="space-y-6">
            <TabsList className="grid grid-cols-4 w-full max-w-2xl">
              <TabsTrigger value="rewards" className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <span className="hidden sm:inline">Belønninger</span>
              </TabsTrigger>
              <TabsTrigger value="balance" className="flex items-center gap-2">
                <Coins className="w-4 h-4" />
                <span className="hidden sm:inline">Saldo</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">Historikk</span>
              </TabsTrigger>
              <TabsTrigger value="weekly" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Ukeoversikt</span>
              </TabsTrigger>
            </TabsList>

            {/* Active Rewards Tab */}
            <TabsContent value="rewards" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="w-5 h-5 text-gold" />
                    Aktive belønninger
                  </CardTitle>
                  <CardDescription>Godkjente belønninger som kan markeres som brukt</CardDescription>
                </CardHeader>
                <CardContent>
                  {activeRedemptions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Gift className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p>Ingen aktive belønninger</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeRedemptions.map((redemption: any) => (
                        <div 
                          key={redemption.id} 
                          className="flex items-center justify-between p-4 border border-gold/30 bg-gold/5 rounded-lg"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-gold/20 flex items-center justify-center rounded-lg">
                              <Gift className="w-5 h-5 text-gold" />
                            </div>
                            <div>
                              <p className="font-medium">{redemption.reward?.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Godkjent {redemption.reviewed_at ? format(new Date(redemption.reviewed_at), 'd. MMM yyyy', { locale: nb }) : ''}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedReward({
                                name: redemption.reward?.name || '',
                                description: redemption.reward?.description || null,
                                cost: redemption.reward?.cost || 0,
                                approvedAt: redemption.reviewed_at || redemption.created_at,
                              })}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Vis
                            </Button>
                            <Button
                              variant="gold"
                              size="sm"
                              onClick={() => handleMarkAsUsed(redemption.id)}
                              disabled={markUsedMutation.isPending}
                            >
                              {markUsedMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Marker brukt
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Archived rewards */}
              {archivedRedemptions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Archive className="w-5 h-5" />
                      Arkiv
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {archivedRedemptions.map((redemption: any) => (
                        <div 
                          key={redemption.id} 
                          className="flex items-center justify-between p-3 border border-border bg-muted/30 rounded-lg opacity-75"
                        >
                          <div className="flex items-center gap-3">
                            <Gift className="w-4 h-4 text-muted-foreground" />
                            <span>{redemption.reward?.name}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            Brukt {redemption.used_at ? format(new Date(redemption.used_at), 'd. MMM', { locale: nb }) : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Balance Tab */}
            <TabsContent value="balance">
              <Card variant="gold">
                <CardContent className="p-8 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Nåværende saldo</p>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <CoinIcon size="xl" />
                    <span className="text-5xl font-bold text-gold-gradient">
                      {selectedStudent.balance.toLocaleString('nb-NO')}
                    </span>
                  </div>
                  <p className="text-muted-foreground">SkoleCoin</p>
                  
                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="bg-background/50 p-4 rounded-lg">
                      <TrendingUp className="w-6 h-6 text-success mx-auto mb-2" />
                      <p className="text-2xl font-bold">{selectedStudent.totalEarned.toLocaleString('nb-NO')}</p>
                      <p className="text-sm text-muted-foreground">Totalt opptjent</p>
                    </div>
                    <div className="bg-background/50 p-4 rounded-lg">
                      <Gift className="w-6 h-6 text-gold mx-auto mb-2" />
                      <p className="text-2xl font-bold">{studentRedemptions.filter((r: any) => r.status === 'approved').length}</p>
                      <p className="text-sm text-muted-foreground">Belønninger innløst</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history">
              <Card>
                <CardHeader>
                  <CardTitle>Transaksjonshistorikk</CardTitle>
                </CardHeader>
                <CardContent>
                  {studentTransactions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <History className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p>Ingen transaksjoner ennå</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {studentTransactions.slice(0, 20).map((tx: any) => (
                        <div 
                          key={tx.id} 
                          className="flex items-center justify-between p-3 border border-border rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{tx.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(tx.created_at), 'd. MMM yyyy', { locale: nb })}
                            </p>
                          </div>
                          <span className={`font-bold ${tx.amount > 0 ? 'text-success' : 'text-destructive'}`}>
                            {tx.amount > 0 ? '+' : ''}{tx.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Weekly Overview Tab */}
            <TabsContent value="weekly">
              <Card>
                <CardHeader>
                  <CardTitle>Ukeoversikt</CardTitle>
                  <CardDescription>SkoleCoin opptjent per uke</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {getWeeklyEarnings().map((week, index) => (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{week.label}</p>
                          <p className="text-sm text-muted-foreground">
                            {week.start} - {week.end}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <CoinIcon size="sm" />
                          <span className="text-xl font-bold text-gold">
                            {week.earned}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Reward Ticket Dialog */}
        {selectedReward && (
          <RewardTicket
            isOpen={!!selectedReward}
            onClose={() => setSelectedReward(null)}
            reward={selectedReward}
            studentName={selectedStudent.name}
          />
        )}

        {/* Withdraw Coins Dialog */}
        <Dialog open={showWithdrawDialog} onOpenChange={setShowWithdrawDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <MinusCircle className="w-5 h-5" />
                Trekk tilbake coins
              </DialogTitle>
              <DialogDescription>
                Trekk tilbake coins fra {selectedStudent.name}. Nåværende saldo: {selectedStudent.balance} coins
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Antall coins å trekke tilbake</Label>
                <div className="flex items-center gap-2">
                  <CoinIcon size="sm" />
                  <Input
                    type="number"
                    min={1}
                    max={selectedStudent.balance}
                    value={withdrawAmount || ''}
                    onChange={(e) => setWithdrawAmount(parseInt(e.target.value) || 0)}
                    placeholder="0"
                  />
                </div>
                {withdrawAmount > selectedStudent.balance && (
                  <p className="text-xs text-destructive">Kan ikke trekke mer enn saldoen</p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Begrunnelse (påkrevd)</Label>
                <Input
                  value={withdrawReason}
                  onChange={(e) => setWithdrawReason(e.target.value)}
                  placeholder="F.eks. Feil tildeling, korrigering..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowWithdrawDialog(false)}>
                Avbryt
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleWithdrawCoins}
                disabled={isWithdrawing || withdrawAmount <= 0 || withdrawAmount > selectedStudent.balance || !withdrawReason.trim()}
              >
                {isWithdrawing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Trekker tilbake...
                  </>
                ) : (
                  `Trekk tilbake ${withdrawAmount} coins`
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </AppLayout>
    );
  }

  // Classroom selection view
  if (!selectedClassroom) {
    return (
      <AppLayout requiredRole="admin">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Elevoversikt</h1>
            <p className="text-muted-foreground mt-1">Velg en klasse for å se elevene</p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-gold" />
            </div>
          ) : classrooms.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">Ingen klasser enda</h3>
                <p className="text-muted-foreground">
                  Opprett klasser i klasseoversikten.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {studentsByClassroom.map((classroom) => (
                <Card 
                  key={classroom.id}
                  variant="interactive"
                  className="cursor-pointer"
                  onClick={() => setSelectedClassroom(classroom.id)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-gold" />
                        {classroom.name}
                      </CardTitle>
                      <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">
                        {classroom.classCode}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Elever</span>
                        <span className="font-bold text-lg">{classroom.students.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Klassekasse</span>
                        <CoinValue value={classroom.classroomWalletBalance} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  // Student list view (within a classroom)
  return (
    <AppLayout requiredRole="admin">
      <div className="space-y-6">
        {/* Back navigation */}
        <button 
          onClick={() => setSelectedClassroom(null)}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Tilbake til klasseoversikt
        </button>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{selectedClassroomData?.name}</h1>
            <p className="text-muted-foreground mt-1">Klikk på en elev for å se detaljer</p>
          </div>
          <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30 text-lg px-4 py-2">
            {selectedClassroomData?.classCode}
          </Badge>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Søk etter elev..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Student list */}
        {studentsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : filteredStudents.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-semibold mb-2">
                {searchQuery ? 'Ingen elever funnet' : 'Ingen elever i denne klassen'}
              </h3>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map((student) => (
              <Card 
                key={student.id}
                variant="interactive"
                className="cursor-pointer"
                onClick={() => setSelectedStudent(student)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gold/10 flex items-center justify-center font-bold text-gold text-lg rounded-lg">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{student.name}</p>
                      <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                    </div>
                    <CoinValue value={student.balance} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminStudents;