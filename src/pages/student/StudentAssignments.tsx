import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAssignments } from '@/hooks/useAssignments';
import { useClassrooms } from '@/hooks/useClassrooms';
import { BookOpen, Calendar, Clock, CheckCircle } from 'lucide-react';
import { format, isPast, isToday, isTomorrow, differenceInDays } from 'date-fns';
import { nb } from 'date-fns/locale';

const StudentAssignments = () => {
  const { myClassroom } = useClassrooms();
  const { data: assignments = [], isLoading } = useAssignments(myClassroom?.classroom?.id);

  // Sort assignments by due date
  const sortedAssignments = [...assignments].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  // Separate into upcoming and past
  const now = new Date();
  const upcomingAssignments = sortedAssignments.filter(a => !isPast(new Date(a.dueDate)) || isToday(new Date(a.dueDate)));
  const pastAssignments = sortedAssignments.filter(a => isPast(new Date(a.dueDate)) && !isToday(new Date(a.dueDate)));

  const getDueDateLabel = (dueDate: string) => {
    const date = new Date(dueDate);
    if (isToday(date)) return { label: 'I dag', variant: 'destructive' as const };
    if (isTomorrow(date)) return { label: 'I morgen', variant: 'warning' as const };
    const days = differenceInDays(date, now);
    if (days <= 3) return { label: `Om ${days} dager`, variant: 'warning' as const };
    if (days <= 7) return { label: `Om ${days} dager`, variant: 'secondary' as const };
    return { label: format(date, 'd. MMM', { locale: nb }), variant: 'outline' as const };
  };

  const getSubjectColor = (subject: string) => {
    const colors: Record<string, string> = {
      'Matematikk': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'Norsk': 'bg-red-500/20 text-red-400 border-red-500/30',
      'Engelsk': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      'Naturfag': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Samfunnsfag': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    };
    return colors[subject] || 'bg-muted text-muted-foreground border-border';
  };

  if (!myClassroom?.classroom) {
    return (
      <AppLayout requiredRole="student">
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h2 className="text-xl font-semibold mb-2">Ingen klasse</h2>
          <p className="text-muted-foreground">Du må være med i en klasse for å se lekser.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout requiredRole="student">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-gold" />
            Lekser
          </h1>
          <p className="text-muted-foreground mt-1">
            Oppgaver og innleveringer for {myClassroom.classroom.name}
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-2 border-gold border-t-transparent rounded-full mx-auto" />
          </div>
        ) : assignments.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <CheckCircle className="w-16 h-16 mx-auto mb-4 text-success opacity-50" />
              <h2 className="text-xl font-semibold mb-2">Ingen lekser</h2>
              <p className="text-muted-foreground">Du har ingen oppgaver akkurat nå. Godt jobbet!</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Upcoming Assignments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gold" />
                  Kommende oppgaver
                </CardTitle>
                <CardDescription>Lekser som skal leveres</CardDescription>
              </CardHeader>
              <CardContent>
                {upcomingAssignments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>Ingen kommende oppgaver!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingAssignments.map((assignment) => {
                      const dueInfo = getDueDateLabel(assignment.dueDate);
                      return (
                        <div
                          key={assignment.id}
                          className="p-4 border border-border hover:border-gold/30 transition-colors rounded-lg"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className={getSubjectColor(assignment.subject)}>
                                  {assignment.subject}
                                </Badge>
                                <Badge variant={dueInfo.variant}>
                                  {dueInfo.label}
                                </Badge>
                              </div>
                              <h3 className="font-semibold text-foreground">{assignment.title}</h3>
                              {assignment.description && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  {assignment.description}
                                </p>
                              )}
                            </div>
                            <div className="text-right text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {format(new Date(assignment.dueDate), 'd. MMM yyyy', { locale: nb })}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Past Assignments */}
            {pastAssignments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-muted-foreground">
                    <CheckCircle className="w-5 h-5" />
                    Tidligere oppgaver
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {pastAssignments.slice(0, 5).map((assignment) => (
                      <div
                        key={assignment.id}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg opacity-75"
                      >
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-xs">
                            {assignment.subject}
                          </Badge>
                          <span className="text-sm">{assignment.title}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(assignment.dueDate), 'd. MMM', { locale: nb })}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default StudentAssignments;