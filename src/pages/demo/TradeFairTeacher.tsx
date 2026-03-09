import { useState } from 'react';
import { useTradeFairDemoStore, DEMO_CATEGORIES } from '@/stores/tradeFairDemoStore';
import { ThemedBackground } from '@/components/themes/ThemedBackground';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { 
  ArrowLeft, 
  Check, 
  Users, 
  Coins, 
  BookOpen, 
  Plus, 
  Trash2,
  Sparkles,
  Calendar
} from 'lucide-react';
import { CoinIcon } from '@/components/CoinIcon';
import { FridaStudentSummary } from '@/components/FridaStudentSummary';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays } from 'date-fns';
import { nb } from 'date-fns/locale';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import { useCoinSound } from '@/hooks/useCoinSound';

const SUBJECTS = ['Matematikk', 'Norsk', 'Engelsk', 'Naturfag', 'Samfunnsfag', 'Annet'];

export const TradeFairTeacher = () => {
  const { 
    students, 
    transactions,
    assignments,
    selectedStudentId, 
    setSelectedStudent, 
    awardCoins,
    addAssignment,
    deleteAssignment,
    setDemoRole 
  } = useTradeFairDemoStore();
  
  const { playChaChing } = useCoinSound();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [awardedStudentName, setAwardedStudentName] = useState('');
  const [awardedStudentId, setAwardedStudentId] = useState<string | null>(null);
  
  // Assignment dialog
  const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    subject: '',
    description: '',
    dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
  });
  
  const selectedStudent = students.find(s => s.id === selectedStudentId);

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudent(studentId);
    setSelectedCategory(null);
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  const handleAwardCoins = () => {
    if (!selectedStudentId || !selectedCategory) return;
    
    const category = DEMO_CATEGORIES.find(c => c.id === selectedCategory);
    awardCoins(selectedStudentId, selectedCategory, category?.description || 'Godt arbeid!');
    
    setAwardedStudentName(selectedStudent?.name || '');
    setAwardedStudentId(selectedStudentId);
    setShowSuccess(true);
    
    // Play cha-ching sound
    playChaChing();
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    setSelectedStudent(null);
    setSelectedCategory(null);
    setAwardedStudentId(null);
  };

  const handleViewStudentAccount = () => {
    handleSuccessClose();
    setDemoRole('student');
  };

  const handleBack = () => {
    if (selectedCategory) {
      setSelectedCategory(null);
    } else if (selectedStudentId) {
      setSelectedStudent(null);
    } else {
      setDemoRole('select');
    }
  };

  const handleCreateAssignment = () => {
    if (!assignmentForm.title || !assignmentForm.subject || !assignmentForm.dueDate) return;
    
    addAssignment({
      title: assignmentForm.title,
      subject: assignmentForm.subject,
      description: assignmentForm.description,
      dueDate: new Date(assignmentForm.dueDate).toISOString(),
    });
    
    setAssignmentDialogOpen(false);
    setAssignmentForm({
      title: '',
      subject: '',
      description: '',
      dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    });
  };

  // Get demo student (Emma) for Frida summary
  const demoStudent = students.find(s => s.id === 'tf-student-1');
  const demoStudentTransactions = demoStudent 
    ? transactions.filter(t => t.studentId === demoStudent.id).map(t => ({
        amount: t.amount,
        category: t.category,
        created_at: t.createdAt,
        description: t.description,
      }))
    : [];

  return (
    <div className="min-h-screen bg-background">
      <ThemedBackground />
      
      {/* Header */}
      <header className="border-b bg-card/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={handleBack}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <img src={skolecoinTextLogo} alt="SkoleCoin" className="h-5" />
          </div>
          <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">
            Lærer Demo
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl relative z-10">
        <AnimatePresence mode="wait">
          {/* Success Animation - Enhanced for Demo */}
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="fixed inset-0 z-[100] flex items-center justify-center"
            >
              {/* Subtle glassmorphism overlay */}
              <motion.div 
                className="absolute inset-0 bg-background/25 backdrop-blur-md"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
              />
              
              {/* Confetti burst */}
              {[...Array(24)].map((_, i) => (
                <motion.div
                  key={`confetti-${i}`}
                  initial={{ 
                    opacity: 0, 
                    x: 0, 
                    y: 0,
                    rotate: 0,
                    scale: 0
                  }}
                  animate={{ 
                    opacity: [0, 1, 1, 0], 
                    x: (Math.random() - 0.5) * 400,
                    y: -150 - Math.random() * 250,
                    rotate: Math.random() * 720 - 360,
                    scale: [0, 1.5, 1, 0.5]
                  }}
                  transition={{ 
                    duration: 2,
                    delay: 0.2 + i * 0.03,
                    ease: "easeOut"
                  }}
                  className="absolute w-4 h-4 z-10"
                  style={{ 
                    background: ['#ffc107', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96f2d7', '#ffd43b', '#ff9ff3', '#54a0ff'][i % 8],
                    borderRadius: i % 3 === 0 ? '50%' : i % 3 === 1 ? '2px' : '0',
                  }}
                />
              ))}

              {/* Radial glow */}
              <motion.div
                className="absolute w-[500px] h-[500px] rounded-full"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 1], opacity: [0, 0.6, 0.4] }}
                transition={{ duration: 0.8 }}
                style={{
                  background: 'radial-gradient(circle, rgba(255,193,7,0.4) 0%, rgba(255,193,7,0.1) 50%, transparent 70%)',
                }}
              />
              
              <div className="relative z-20 text-center space-y-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                  className="w-28 h-28 mx-auto bg-success/20 rounded-full flex items-center justify-center border-4 border-success/50 shadow-2xl"
                  style={{
                    boxShadow: '0 0 60px rgba(34, 197, 94, 0.4), 0 0 100px rgba(255, 193, 7, 0.2)'
                  }}
                >
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <Check className="w-14 h-14 text-success" />
                  </motion.div>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <motion.h2 
                    className="text-5xl font-bold text-gold mb-3"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    style={{ textShadow: '0 0 30px rgba(255, 193, 7, 0.5)' }}
                  >
                    +10 coins sendt til {awardedStudentName.split(' ')[0]}!
                  </motion.h2>
                  <p className="text-xl text-foreground/70">
                    🎉 Belønning registrert!
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-col gap-3 pt-4"
                >
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={handleSuccessClose}
                    className="text-foreground border-white/30 bg-white hover:bg-white/90 text-black font-semibold"
                  >
                    Lukk
                  </Button>
                </motion.div>

                {/* Small "Se i elevkonto" button in bottom-right corner */}
                {awardedStudentId === 'tf-student-1' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="fixed bottom-6 right-6 z-30"
                  >
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleViewStudentAccount}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted text-xs"
                    >
                      Se i elevkonto →
                    </Button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {/* Step 1: Select Student */}
          {!selectedStudentId && !showSuccess && (
            <motion.div
              key="students"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  Velg en elev
                </h1>
                <p className="text-muted-foreground">
                  Hvem skal få coins i dag?
                </p>
              </div>

              <Tabs defaultValue="coins">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="coins">
                    <Coins className="w-4 h-4 mr-2" />
                    Gi coins
                  </TabsTrigger>
                  <TabsTrigger value="frida">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Frida AI
                  </TabsTrigger>
                  <TabsTrigger value="assignments">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Lekser
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="coins" className="mt-6">
                  <div className="space-y-3">
                    {students.map((student, index) => (
                      <motion.div
                        key={student.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card
                          className="cursor-pointer transition-all hover:border-gold/50 hover:shadow-md"
                          onClick={() => handleSelectStudent(student.id)}
                        >
                          <CardContent className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center text-3xl">
                                {student.avatar}
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg flex items-center gap-2">
                                  {student.name}
                                  {student.id === 'tf-student-1' && (
                                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800 font-medium">
                                      DEMO
                                    </Badge>
                                  )}
                                </h3>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <CoinIcon size="sm" />
                                  <span>{student.balance} coins</span>
                                </div>
                              </div>
                            </div>
                            <Button variant="gold" size="sm">
                              <Coins className="w-4 h-4 mr-2" />
                              Gi coins
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="frida" className="mt-6">
                  {demoStudent && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg border">
                        <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-2xl">
                          {demoStudent.avatar}
                        </div>
                        <div>
                          <h3 className="font-semibold flex items-center gap-2">
                            {demoStudent.name}
                            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/30">
                              demo
                            </Badge>
                          </h3>
                          <p className="text-sm text-muted-foreground">AI-sammendrag for denne eleven</p>
                        </div>
                      </div>
                      <FridaStudentSummary
                        studentName={demoStudent.name}
                        transactions={demoStudentTransactions}
                        redemptions={[]}
                        balance={demoStudent.balance}
                      />
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="assignments" className="mt-6">
                  <div className="flex justify-end mb-4">
                    <Button variant="gold" onClick={() => setAssignmentDialogOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Ny lekse
                    </Button>
                  </div>
                  
                  {assignments.length === 0 ? (
                    <Card>
                      <CardContent className="py-12 text-center">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                        <p className="text-muted-foreground">Ingen lekser enda</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {assignments.map((assignment) => (
                        <Card key={assignment.id}>
                          <CardContent className="p-4 flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">{assignment.title}</h3>
                                <Badge variant="outline">{assignment.subject}</Badge>
                              </div>
                              {assignment.description && (
                                <p className="text-sm text-muted-foreground mb-2">
                                  {assignment.description}
                                </p>
                              )}
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Calendar className="w-3 h-3" />
                                Frist: {format(new Date(assignment.dueDate), 'PPP', { locale: nb })}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteAssignment(assignment.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </motion.div>
          )}

          {/* Step 2: Select Category */}
          {selectedStudentId && !selectedCategory && !showSuccess && (
            <motion.div
              key="categories"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto bg-muted rounded-full flex items-center justify-center text-4xl mb-4">
                  {selectedStudent?.avatar}
                </div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {selectedStudent?.name}
                </h1>
                <p className="text-muted-foreground">
                  Velg kategori for belønning
                </p>
              </div>


              <div className="grid sm:grid-cols-2 gap-4">
                {DEMO_CATEGORIES.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className="cursor-pointer transition-all hover:border-gold/50 hover:shadow-md"
                      onClick={() => handleSelectCategory(category.id)}
                    >
                      <CardContent className="p-6 text-center">
                        <div className="text-4xl mb-3">{category.emoji}</div>
                        <h3 className="font-semibold text-lg mb-1">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">{category.description}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step 3: Confirm Award */}
          {selectedStudentId && selectedCategory && !showSuccess && (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <Card className="max-w-md mx-auto">
                <CardHeader className="text-center">
                  <div className="flex justify-center gap-2 mb-4">
                    <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-3xl">
                      {selectedStudent?.avatar}
                    </div>
                  </div>
                  <CardTitle>{selectedStudent?.name}</CardTitle>
                  <CardDescription>
                    {DEMO_CATEGORIES.find(c => c.id === selectedCategory)?.emoji}{' '}
                    {DEMO_CATEGORIES.find(c => c.id === selectedCategory)?.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center space-y-6">
                  <div className="bg-gold/10 rounded-xl p-6">
                    <div className="flex items-center justify-center gap-3 mb-2">
                      <CoinIcon size="lg" />
                      <span className="text-4xl font-bold text-gold">+10</span>
                    </div>
                    <p className="text-muted-foreground">SkoleCoin</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setSelectedCategory(null)}
                    >
                      Tilbake
                    </Button>
                    <Button 
                      variant="gold" 
                      className="flex-1"
                      onClick={handleAwardCoins}
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Gi coins!
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Assignment Dialog */}
      <Dialog open={assignmentDialogOpen} onOpenChange={setAssignmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Opprett ny lekse</DialogTitle>
            <DialogDescription>
              Legg til en lekse for klassen
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Fag</Label>
              <Select
                value={assignmentForm.subject}
                onValueChange={(value) => setAssignmentForm({ ...assignmentForm, subject: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Velg fag" />
                </SelectTrigger>
                <SelectContent>
                  {SUBJECTS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tittel</Label>
              <Input
                value={assignmentForm.title}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, title: e.target.value })}
                placeholder="F.eks. Kapittel 5 - Brøk"
              />
            </div>
            <div className="space-y-2">
              <Label>Beskrivelse (valgfritt)</Label>
              <Textarea
                value={assignmentForm.description}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, description: e.target.value })}
                placeholder="Legg til detaljer..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label>Innleveringsfrist</Label>
              <Input
                type="date"
                value={assignmentForm.dueDate}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssignmentDialogOpen(false)}>
              Avbryt
            </Button>
            <Button
              variant="gold"
              onClick={handleCreateAssignment}
              disabled={!assignmentForm.title || !assignmentForm.subject || !assignmentForm.dueDate}
            >
              Opprett
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
