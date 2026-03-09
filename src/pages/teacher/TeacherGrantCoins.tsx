import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CoinIcon } from '@/components/CoinIcon';
import { ClaimCoinAnimation } from '@/components/ClaimCoinAnimation';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useAwardClassroomCoins, useClassroomWallet } from '@/hooks/useClassroomWallet';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Coins, Sparkles, Users, ChevronRight, Wallet } from 'lucide-react';

const TeacherGrantCoins = () => {
  const [selectedClassroom, setSelectedClassroom] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [showAnimation, setShowAnimation] = useState(false);
  const [animationAmount, setAnimationAmount] = useState(0);
  
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const awardClassroomCoins = useAwardClassroomCoins();
  const { data: classroomWallet } = useClassroomWallet(selectedClassroom || undefined);
  const { toast } = useToast();

  const selectedClassroomData = classrooms.find(c => c.id === selectedClassroom);

  const handleAwardClassroom = async () => {
    if (!selectedClassroom || amount <= 0 || !description.trim()) {
      toast({
        title: 'Mangler informasjon',
        description: 'Angi antall coins og skriv en begrunnelse.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await awardClassroomCoins.mutateAsync({
        classroomId: selectedClassroom,
        amount,
        description,
      });

      setAnimationAmount(amount);
      setShowAnimation(true);
      setAmount(10);
      setDescription('');
    } catch (error) {
      toast({
        title: 'Oi, noe gikk galt',
        description: error instanceof Error ? error.message : 'Kunne ikke tildele coins.',
        variant: 'destructive',
      });
    }
  };

  const handleBackToClassrooms = () => {
    setSelectedClassroom(null);
  };

  return (
    <AppLayout requiredRole="teacher">
      <ClaimCoinAnimation
        isVisible={showAnimation}
        amount={animationAmount}
        onComplete={() => setShowAnimation(false)}
      />
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tildel SkoleCoin</h1>
          <p className="text-muted-foreground mt-1">Legg til coins i klassekassen</p>
        </div>

        {/* Breadcrumb */}
        {selectedClassroom && (
          <div className="flex items-center gap-2 text-sm">
            <button 
              onClick={handleBackToClassrooms}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Klasser
            </button>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium text-gold">{selectedClassroomData?.name}</span>
          </div>
        )}

        {/* Classroom selection */}
        {!selectedClassroom && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gold" />
                Velg klasse
              </CardTitle>
              <CardDescription>Velg klassen du vil tildele coins til</CardDescription>
            </CardHeader>
            <CardContent>
              {classroomsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gold" />
                </div>
              ) : classrooms.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Ingen klasser funnet. Opprett en klasse først.
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classrooms.map((classroom) => (
                    <button
                      key={classroom.id}
                      onClick={() => setSelectedClassroom(classroom.id)}
                      className="p-6 border border-border hover:border-gold/50 hover:bg-gold/5 transition-all text-left group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-12 h-12 bg-gold/10 flex items-center justify-center">
                          <Users className="w-6 h-6 text-gold" />
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-gold transition-colors" />
                      </div>
                      <h3 className="text-lg font-semibold">{classroom.name}</h3>
                      <p className="text-sm text-muted-foreground">Kode: {classroom.classCode}</p>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Award to classroom treasury */}
        {selectedClassroom && (
          <div className="max-w-xl mx-auto">
            <Card variant="gold">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-gold" />
                  Klassekasse - {selectedClassroomData?.name}
                </CardTitle>
                <CardDescription>
                  Tildel coins til klassens felles kasse
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Current balance */}
                <div className="bg-background p-4 border border-gold/20 text-center">
                  <p className="text-sm text-muted-foreground mb-2">Nåværende saldo i klassekassen</p>
                  <div className="flex items-center justify-center gap-3">
                    <CoinIcon size="lg" />
                    <span className="text-4xl font-bold text-gold-gradient">
                      {classroomWallet?.balance?.toLocaleString('nb-NO') || 0}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Antall coins</label>
                  <div className="flex items-center gap-2">
                    <CoinIcon size="md" />
                    <Input
                      type="number"
                      min={1}
                      max={1000}
                      value={amount}
                      onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                      className="text-2xl font-bold h-12"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Begrunnelse</label>
                  <Input
                    placeholder="F.eks. 'Fin innsats av hele klassen!'"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Submit button */}
                <Button
                  variant="gold"
                  size="lg"
                  className="w-full"
                  onClick={handleAwardClassroom}
                  disabled={amount <= 0 || !description.trim() || awardClassroomCoins.isPending}
                >
                  {awardClassroomCoins.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sender...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Legg til {amount} coins i klassekassen
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default TeacherGrantCoins;
