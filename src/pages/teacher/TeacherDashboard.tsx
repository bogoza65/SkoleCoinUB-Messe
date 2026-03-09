import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CoinIcon, CoinValue } from '@/components/CoinIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useStudents } from '@/hooks/useStudents';
import { ClassroomDetailCard } from '@/components/teacher/ClassroomDetailCard';
import { Link } from 'react-router-dom';
import { Users, Coins, ArrowRight, CheckSquare, User, Loader2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const { data: students = [], isLoading: studentsLoading } = useStudents();
  const [selectedClassroomId, setSelectedClassroomId] = useState<string | null>(null);

  // Group students by classroom
  const studentsByClassroom = classrooms.map(classroom => ({
    ...classroom,
    students: students.filter(s => s.classroomId === classroom.id),
    totalCoins: students
      .filter(s => s.classroomId === classroom.id)
      .reduce((sum, s) => sum + s.balance, 0),
  }));

  const selectedClassroom = studentsByClassroom.find(c => c.id === selectedClassroomId);

  const isLoading = classroomsLoading || studentsLoading;

  // If a classroom is selected, show detailed view
  if (selectedClassroom) {
    return (
      <AppLayout requiredRole="teacher">
        <ClassroomDetailCard 
          classroom={{
            id: selectedClassroom.id,
            name: selectedClassroom.name,
            classCode: selectedClassroom.classCode,
            students: selectedClassroom.students,
          }}
          onBack={() => setSelectedClassroomId(null)}
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Velkommen, {user?.name.split(' ')[0]}! 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Her er en oversikt over dine klasser og elever.
            </p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid sm:grid-cols-3 gap-6">
          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gold/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-gold" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Mine klasser</p>
                  <p className="text-2xl font-bold text-foreground">{classrooms.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card variant="elevated">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 flex items-center justify-center">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Totalt elever</p>
                  <p className="text-2xl font-bold text-foreground">{students.length}</p>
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
                  <p className="text-sm text-muted-foreground">Totalt coins</p>
                  <p className="text-2xl font-bold text-foreground">
                    {students.reduce((sum, s) => sum + s.balance, 0).toLocaleString('nb-NO')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Classes overview - Clickable */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-gold" />
                Mine klasser
              </CardTitle>
              <CardDescription>Klikk på en klasse for detaljert oversikt</CardDescription>
            </div>
            <Button variant="gold" asChild>
              <Link to="/app/teacher/grant" className="flex items-center gap-2">
                <Coins className="w-4 h-4" />
                Tildel coins
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : classrooms.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen klasser enda</p>
                <p className="text-sm">Kontakt administrator for å bli tilordnet en klasse.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {studentsByClassroom.map((classroom) => (
                  <motion.button
                    key={classroom.id}
                    onClick={() => setSelectedClassroomId(classroom.id)}
                    className="p-5 border border-border hover:border-gold/50 hover:shadow-md transition-all text-left group"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">{classroom.name}</h3>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-gold transition-colors" />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Elever</span>
                        <span className="font-medium">{classroom.students.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Klassekode</span>
                        <Badge variant="outline" className="bg-gold/10 text-gold border-gold/30">
                          {classroom.classCode || '—'}
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-border">
                      <p className="text-xs text-gold font-medium group-hover:underline">
                        Se detaljer →
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-2 gap-6">
          <Card className="group hover:border-gold/30 transition-colors">
            <CardContent className="p-6">
              <Link to="/app/teacher/grant" className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gold/10 group-hover:bg-gold/20 transition-colors flex items-center justify-center">
                  <Coins className="w-7 h-7 text-gold" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">Tildel coins</h3>
                  <p className="text-sm text-muted-foreground">Belønn elever for god innsats</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-gold transition-colors" />
              </Link>
            </CardContent>
          </Card>

          <Card className="group hover:border-gold/30 transition-colors">
            <CardContent className="p-6">
              <Link to="/app/teacher/approvals" className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 group-hover:bg-primary/20 transition-colors flex items-center justify-center">
                  <CheckSquare className="w-7 h-7 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">Godkjenninger</h3>
                  <p className="text-sm text-muted-foreground">Behandle innløsningsforespørsler</p>
                </div>
                <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
};

export default TeacherDashboard;
