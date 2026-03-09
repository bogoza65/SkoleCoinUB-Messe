import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { useStudents } from '@/hooks/useStudents';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useAwardCoins } from '@/hooks/useAwardCoins';
import { useAwardClassroomCoins, useClassroomWallet } from '@/hooks/useClassroomWallet';
import { useToast } from '@/hooks/use-toast';
import { Search, User, Loader2, Check, Coins, Sparkles, Users, ChevronRight, Wallet, UsersRound } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Event presets with default coin amounts
const defaultEventPresets = [
  { id: 'homework', label: 'Lekser gjort', emoji: '📚', defaultAmount: 5 },
  { id: 'good_behavior', label: 'God oppførsel', emoji: '⭐', defaultAmount: 3 },
  { id: 'participation', label: 'Aktiv deltakelse', emoji: '🙋', defaultAmount: 5 },
  { id: 'helping', label: 'Hjelp til medelev', emoji: '🤝', defaultAmount: 10 },
  { id: 'test_good', label: 'God prøve', emoji: '📝', defaultAmount: 15 },
  { id: 'achievement', label: 'Spesiell prestasjon', emoji: '🏆', defaultAmount: 25 },
  { id: 'other', label: 'Annet', emoji: '✨', defaultAmount: null },
];

const TeacherGrantCoins = () => {
  const [selectedClassroom, setSelectedClassroom] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [amount, setAmount] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('other');
  const [awardType, setAwardType] = useState<'students' | 'classroom'>('students');
  const [eventPresets, setEventPresets] = useState(defaultEventPresets);
  const [editingPreset, setEditingPreset] = useState<string | null>(null);
  const [isMassAwarding, setIsMassAwarding] = useState(false);
  
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const { data: students, isLoading: studentsLoading } = useStudents(selectedClassroom || undefined);
  const awardCoins = useAwardCoins();
  const awardClassroomCoins = useAwardClassroomCoins();
  const { data: classroomWallet } = useClassroomWallet(selectedClassroom || undefined);
  const { toast } = useToast();

  const filteredStudents = students?.filter(
    s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         s.email.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const selectedStudentData = students?.find(s => s.id === selectedStudent);
  const selectedClassroomData = classrooms.find(c => c.id === selectedClassroom);

  const handleAwardStudent = async () => {
    if (!selectedStudent || amount <= 0 || !description.trim()) {
      toast({
        title: 'Mangler informasjon',
        description: 'Velg en elev, angi antall coins og skriv en begrunnelse.',
        variant: 'destructive',
      });
      return;
    }

    try {
      await awardCoins.mutateAsync({
        studentId: selectedStudent,
        amount,
        description,
        category,
      });

      toast({
        title: 'Flott! Coins tildelt! 🎉',
        description: `${amount} SkoleCoin er sendt til ${selectedStudentData?.name}.`,
      });

      // Reset form
      setSelectedStudent(null);
      setAmount(10);
      setDescription('');
      setCategory('other');
    } catch (error) {
      toast({
        title: 'Oi, noe gikk galt',
        description: error instanceof Error ? error.message : 'Kunne ikke tildele coins.',
        variant: 'destructive',
      });
    }
  };

  const handleAwardMultipleStudents = async () => {
    if (selectedStudents.length === 0 || amount <= 0 || !description.trim()) {
      toast({
        title: 'Mangler informasjon',
        description: 'Velg minst én elev, angi antall coins og skriv en begrunnelse.',
        variant: 'destructive',
      });
      return;
    }

    setIsMassAwarding(true);
    let successCount = 0;
    let failCount = 0;

    for (const studentId of selectedStudents) {
      try {
        await awardCoins.mutateAsync({
          studentId,
          amount,
          description,
          category,
        });
        successCount++;
      } catch (error) {
        failCount++;
      }
    }

    setIsMassAwarding(false);

    if (failCount === 0) {
      toast({
        title: 'Flott! Coins tildelt! 🎉',
        description: `${amount} SkoleCoin er sendt til ${successCount} elever.`,
      });
    } else {
      toast({
        title: 'Delvis fullført',
        description: `${successCount} fikk coins, ${failCount} feilet.`,
        variant: 'destructive',
      });
    }

    // Reset form
    setSelectedStudents([]);
    setAmount(10);
    setDescription('');
    setCategory('other');
  };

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

      // Reset form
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
    setSelectedStudent(null);
    setSelectedStudents([]);
    setSearchQuery('');
    setAwardType('students');
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id));
    }
  };

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tildel SkoleCoin</h1>
          <p className="text-muted-foreground mt-1">Belønn elever eller klassen med SkoleCoin</p>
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

        {/* Award type tabs and form */}
        {selectedClassroom && (
          <Tabs value={awardType} onValueChange={(v) => setAwardType(v as 'students' | 'classroom')} className="space-y-6">
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="students" className="flex items-center gap-2">
                <UsersRound className="w-4 h-4" />
                Til elever
              </TabsTrigger>
              <TabsTrigger value="classroom" className="flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                Klassekasse
              </TabsTrigger>
            </TabsList>

            {/* Award to students (unified multi-select) */}
            <TabsContent value="students">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Multi-student selection */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UsersRound className="w-5 h-5 text-gold" />
                      Velg elev(er) fra {selectedClassroomData?.name}
                    </CardTitle>
                    <CardDescription>
                      Velg én eller flere elever som skal motta coins
                      {selectedStudents.length > 0 && (
                        <Badge variant="goldSolid" className="ml-2">
                          {selectedStudents.length} valgt
                        </Badge>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="Søk etter elev..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={toggleSelectAll}
                      >
                        {selectedStudents.length === filteredStudents.length ? 'Fjern alle' : 'Velg alle'}
                      </Button>
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {studentsLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-6 h-6 animate-spin text-gold" />
                        </div>
                      ) : filteredStudents.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                          {searchQuery ? 'Ingen elever funnet' : 'Ingen elever i denne klassen enda'}
                        </p>
                      ) : (
                        filteredStudents.map((student) => {
                          const isSelected = selectedStudents.includes(student.id);
                          return (
                            <button
                              key={student.id}
                              onClick={() => toggleStudentSelection(student.id)}
                              className={cn(
                                'w-full flex items-center gap-3 p-3 border transition-all text-left',
                                isSelected
                                  ? 'border-gold bg-gold/5 shadow-gold'
                                  : 'border-border hover:border-gold/50'
                              )}
                            >
                              <Checkbox
                                checked={isSelected}
                                className="data-[state=checked]:bg-gold data-[state=checked]:border-gold"
                              />
                              <div className="w-10 h-10 bg-muted flex items-center justify-center font-semibold text-gold">
                                {student.name.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{student.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                              </div>
                              <div className="text-right">
                                <CoinValue value={student.balance} size="sm" />
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Award form */}
                <Card variant="gold">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Coins className="w-5 h-5 text-gold" />
                      Tildeling
                    </CardTitle>
                    <CardDescription>
                      {selectedStudents.length <= 1 ? 'Tildel coins til valgt elev' : `Tildel samme antall coins til ${selectedStudents.length} elever`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Amount */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Antall coins per elev</label>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 flex-1">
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
                    </div>

                    {/* Event Presets */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Hendelse</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {eventPresets.slice(0, 6).map((preset) => (
                          <button
                            key={preset.id}
                            onClick={() => {
                              setCategory(preset.id);
                              if (preset.defaultAmount !== null) {
                                setAmount(preset.defaultAmount);
                              }
                            }}
                            className={cn(
                              'flex flex-col items-center gap-1 p-2 border transition-all',
                              category === preset.id
                                ? 'border-gold bg-gold/10'
                                : 'border-border hover:border-gold/50'
                            )}
                          >
                            <span className="text-xl">{preset.emoji}</span>
                            <span className="text-xs font-medium">{preset.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-3">
                      <label className="text-sm font-medium">Begrunnelse (vises til elevene)</label>
                      <Input
                        placeholder="F.eks. 'Fin innsats av hele klassen!'"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    {/* Summary */}
                    {selectedStudents.length > 0 && (
                      <div className="bg-background p-4 border border-gold/20">
                        <p className="text-sm text-muted-foreground mb-2">Oppsummering</p>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="font-medium">{selectedStudents.length} elever</span>
                            <p className="text-xs text-muted-foreground">{amount} coins × {selectedStudents.length} = {amount * selectedStudents.length} totalt</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">+</span>
                            <CoinValue value={amount * selectedStudents.length} size="lg" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Submit button */}
                    <Button
                      variant="gold"
                      size="lg"
                      className="w-full"
                      onClick={handleAwardMultipleStudents}
                      disabled={selectedStudents.length === 0 || amount <= 0 || !description.trim() || isMassAwarding}
                    >
                      {isMassAwarding ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sender til {selectedStudents.length} elever...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Send {amount} coins til {selectedStudents.length} elever
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Award to classroom treasury */}
            <TabsContent value="classroom">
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
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 flex-1">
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
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AppLayout>
  );
};

export default TeacherGrantCoins;
