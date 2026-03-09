import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useClassrooms } from '@/hooks/useClassrooms';
import { useAssignments, useCreateAssignment, useDeleteAssignment } from '@/hooks/useAssignments';
import { BookOpen, Plus, Trash2, Calendar, Loader2 } from 'lucide-react';
import { format, isPast, isToday, isTomorrow, addDays } from 'date-fns';
import { nb } from 'date-fns/locale';

const SUBJECTS = [
  'Matematikk',
  'Norsk',
  'Engelsk',
  'Naturfag',
  'Samfunnsfag',
  'KRLE',
  'Kunst og håndverk',
  'Musikk',
  'Kroppsøving',
  'Mat og helse',
  'Annet',
];

const TeacherAssignments = () => {
  const { classrooms, isLoading: classroomsLoading } = useClassrooms();
  const { data: assignments = [], isLoading: assignmentsLoading } = useAssignments();
  const createAssignment = useCreateAssignment();
  const deleteAssignment = useDeleteAssignment();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState<string>('all');
  const [form, setForm] = useState({
    classroomId: '',
    title: '',
    description: '',
    subject: '',
    dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
  });

  const handleCreate = async () => {
    if (!form.classroomId || !form.title || !form.subject || !form.dueDate) return;

    await createAssignment.mutateAsync({
      classroomId: form.classroomId,
      title: form.title,
      description: form.description || undefined,
      subject: form.subject,
      dueDate: new Date(form.dueDate).toISOString(),
    });

    setDialogOpen(false);
    setForm({
      classroomId: '',
      title: '',
      description: '',
      subject: '',
      dueDate: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
    });
  };

  const filteredAssignments = selectedClassroom === 'all'
    ? assignments
    : assignments.filter(a => a.classroomId === selectedClassroom);

  const getDueDateStatus = (dueDate: string) => {
    const date = new Date(dueDate);
    if (isPast(date) && !isToday(date)) {
      return { label: 'Forfalt', variant: 'destructive' as const };
    }
    if (isToday(date)) {
      return { label: 'I dag', variant: 'default' as const };
    }
    if (isTomorrow(date)) {
      return { label: 'I morgen', variant: 'secondary' as const };
    }
    return null;
  };

  const isLoading = classroomsLoading || assignmentsLoading;

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Lekser og oppgaver</h1>
            <p className="text-muted-foreground mt-1">
              Administrer lekser og oppgaver for dine klasser
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gold">
                <Plus className="w-4 h-4 mr-2" />
                Ny oppgave
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Opprett ny oppgave</DialogTitle>
                <DialogDescription>
                  Legg til en lekse eller oppgave for en klasse
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Klasse</Label>
                  <Select
                    value={form.classroomId}
                    onValueChange={(value) => setForm({ ...form, classroomId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg klasse" />
                    </SelectTrigger>
                    <SelectContent>
                      {classrooms.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fag</Label>
                  <Select
                    value={form.subject}
                    onValueChange={(value) => setForm({ ...form, subject: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg fag" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Tittel</Label>
                  <Input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="F.eks. Kapittel 5 - Brøk"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Beskrivelse (valgfritt)</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Legg til detaljer om oppgaven..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Innleveringsfrist</Label>
                  <Input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Avbryt
                </Button>
                <Button
                  variant="gold"
                  onClick={handleCreate}
                  disabled={!form.classroomId || !form.title || !form.subject || !form.dueDate || createAssignment.isPending}
                >
                  {createAssignment.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Opprett
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4">
          <Label className="text-muted-foreground">Filtrer etter klasse:</Label>
          <Select value={selectedClassroom} onValueChange={setSelectedClassroom}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle klasser</SelectItem>
              {classrooms.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Assignments list */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-gold" />
              Oppgaver
            </CardTitle>
            <CardDescription>
              {filteredAssignments.length} oppgave{filteredAssignments.length !== 1 ? 'r' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gold" />
              </div>
            ) : filteredAssignments.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">Ingen oppgaver enda</p>
                <p className="text-sm">Klikk "Ny oppgave" for å opprette en lekse</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAssignments.map((assignment) => {
                  const status = getDueDateStatus(assignment.dueDate);
                  return (
                    <div
                      key={assignment.id}
                      className="p-4 border border-border hover:border-gold/30 transition-colors flex items-start justify-between gap-4"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold truncate">{assignment.title}</h3>
                          <Badge variant="outline" className="shrink-0">
                            {assignment.subject}
                          </Badge>
                          {status && (
                            <Badge variant={status.variant} className="shrink-0">
                              {status.label}
                            </Badge>
                          )}
                        </div>
                        {assignment.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                            {assignment.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Frist: {format(new Date(assignment.dueDate), 'PPP', { locale: nb })}
                          </span>
                          {assignment.classroomName && (
                            <span>{assignment.classroomName}</span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteAssignment.mutate(assignment.id)}
                        disabled={deleteAssignment.isPending}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default TeacherAssignments;
