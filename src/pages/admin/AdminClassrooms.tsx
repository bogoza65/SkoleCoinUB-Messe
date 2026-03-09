import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useClassrooms, Classroom, ClassroomStudent } from '@/hooks/useClassrooms';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import { Plus, Users, Copy, Check, Loader2, Pencil, Trash2, UserMinus, ChevronDown, ChevronRight, GraduationCap, ArrowRightLeft, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useQueryClient } from '@tanstack/react-query';

const AdminClassrooms = () => {
  const { isDemoMode } = useAuth();
  const queryClient = useQueryClient();
  const { 
    classrooms, 
    isLoading, 
    createClassroom, 
    isCreating, 
    students,
    updateClassroom,
    isUpdating,
    deleteClassroom,
    isDeleting,
    removeStudent,
    isRemovingStudent,
  } = useClassrooms();
  const { users } = useAdminUsers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    teacherId: '',
  });
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedClassroom, setExpandedClassroom] = useState<string | null>(null);
  
  // Move student state
  const [moveStudent, setMoveStudent] = useState<{ student: ClassroomStudent; fromClassroom: string } | null>(null);
  const [targetClassroomId, setTargetClassroomId] = useState<string>('');
  const [isMovingStudent, setIsMovingStudent] = useState(false);
  const [isResettingCoins, setIsResettingCoins] = useState<string | null>(null);

  const teachers = users.filter(u => u.role === 'teacher' || u.role === 'admin');
  const NO_TEACHER_VALUE = '__none__';

  const handleResetCoins = async (classroomId: string, classroomName: string) => {
    setIsResettingCoins(classroomId);
    try {
      if (isDemoMode) {
        toast.success(`Coins nullstilt for ${classroomName} (demo-modus)`);
      } else {
        const { error } = await supabase.rpc('reset_classroom_coins' as any, {
          p_classroom_id: classroomId,
        });
        if (error) throw error;
        toast.success(`Coins nullstilt for ${classroomName}!`);
      }
      queryClient.invalidateQueries({ queryKey: ['classroom-wallet'] });
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke nullstille coins');
    } finally {
      setIsResettingCoins(null);
    }
  };

  const handleMoveStudent = async () => {
    if (!moveStudent || !targetClassroomId) return;

    setIsMovingStudent(true);
    try {
      if (isDemoMode) {
        toast.success('Elev flyttet (demo-modus)');
      } else {
        // Remove from old classroom
        const { error: removeError } = await supabase
          .from('classroom_students')
          .delete()
          .eq('student_id', moveStudent.student.studentId)
          .eq('classroom_id', moveStudent.fromClassroom);

        if (removeError) throw removeError;

        // Add to new classroom
        const { error: addError } = await supabase
          .from('classroom_students')
          .insert({
            student_id: moveStudent.student.studentId,
            classroom_id: targetClassroomId,
          });

        if (addError) throw addError;
        
        toast.success('Elev flyttet til ny klasse!');
      }
      
      queryClient.invalidateQueries({ queryKey: ['classroom-students'] });
      setMoveStudent(null);
      setTargetClassroomId('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke flytte elev');
    } finally {
      setIsMovingStudent(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClassroom) {
      updateClassroom({
        id: editingClassroom.id,
        name: formData.name,
        teacherId: formData.teacherId || null,
      }, {
        onSuccess: () => {
          setIsDialogOpen(false);
          setEditingClassroom(null);
          setFormData({ name: '', teacherId: '' });
        },
      });
    } else {
      createClassroom({
        name: formData.name,
        teacherId: formData.teacherId || undefined,
      }, {
        onSuccess: () => {
          setIsDialogOpen(false);
          setFormData({ name: '', teacherId: '' });
        },
      });
    }
  };

  const handleEdit = (classroom: Classroom) => {
    setEditingClassroom(classroom);
    setFormData({
      name: classroom.name,
      teacherId: classroom.teacherId || '',
    });
    setIsDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setIsDialogOpen(open);
    if (!open) {
      setEditingClassroom(null);
      setFormData({ name: '', teacherId: '' });
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success('Klassekode kopiert!');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const getStudentsInClassroom = (classroomId: string): ClassroomStudent[] => {
    return students.filter(s => s.classroomId === classroomId);
  };

  const getTeacherName = (teacherId: string | null) => {
    if (!teacherId) return 'Ikke tildelt';
    const teacher = users.find(u => u.id === teacherId);
    return teacher?.name || 'Ukjent';
  };

  const toggleExpanded = (classroomId: string) => {
    setExpandedClassroom(expandedClassroom === classroomId ? null : classroomId);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Klassestyring</h1>
            <p className="text-muted-foreground">Administrer klasser, lærere og elever</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button variant="gold">
                <Plus className="w-4 h-4 mr-2" />
                Ny klasse
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {editingClassroom ? 'Rediger klasse' : 'Opprett ny klasse'}
                </DialogTitle>
                <DialogDescription>
                  {editingClassroom 
                    ? 'Oppdater klassenavn og tildelt lærer.'
                    : 'En unik klassekode genereres automatisk som elever kan bruke for å bli med.'
                  }
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Klassenavn</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="f.eks. 10A"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ansvarlig lærer</label>
                  <Select
                    value={formData.teacherId || NO_TEACHER_VALUE}
                    onValueChange={(value) => setFormData({ 
                      ...formData, 
                      teacherId: value === NO_TEACHER_VALUE ? '' : value 
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg lærer (valgfritt)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_TEACHER_VALUE}>Ingen lærer</SelectItem>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.id} value={teacher.id}>
                          {teacher.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="submit" variant="gold" className="w-full" disabled={isCreating || isUpdating}>
                    {(isCreating || isUpdating) ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {editingClassroom ? 'Oppdaterer...' : 'Oppretter...'}
                      </>
                    ) : (
                      editingClassroom ? 'Lagre endringer' : 'Opprett klasse'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-gold/10">
                <GraduationCap className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="text-2xl font-bold">{classrooms.length}</p>
                <p className="text-sm text-muted-foreground">Klasser totalt</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-blue-500/10">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{students.length}</p>
                <p className="text-sm text-muted-foreground">Elever i klasser</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-green-500/10">
                <Users className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{teachers.length}</p>
                <p className="text-sm text-muted-foreground">Lærere</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Classrooms list with expandable student details */}
        <Card>
          <CardHeader>
            <CardTitle>Alle klasser</CardTitle>
            <CardDescription>Klikk på en klasse for å se og administrere elever</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : classrooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Ingen klasser opprettet ennå
              </div>
            ) : (
              <div className="space-y-3">
                {classrooms.map((classroom) => {
                  const classroomStudents = getStudentsInClassroom(classroom.id);
                  const isExpanded = expandedClassroom === classroom.id;
                  
                  return (
                    <Collapsible key={classroom.id} open={isExpanded} onOpenChange={() => toggleExpanded(classroom.id)}>
                      <div className="border rounded-lg">
                        <CollapsibleTrigger asChild>
                          <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-4">
                              {isExpanded ? (
                                <ChevronDown className="w-5 h-5 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="w-5 h-5 text-muted-foreground" />
                              )}
                              <div>
                                <h3 className="font-semibold text-lg">{classroom.name}</h3>
                                <p className="text-sm text-muted-foreground">
                                  Lærer: {getTeacherName(classroom.teacherId)}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="font-mono text-sm px-3">
                                  {classroom.classCode}
                                </Badge>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    copyCode(classroom.classCode);
                                  }}
                                >
                                  {copiedCode === classroom.classCode ? (
                                    <Check className="w-4 h-4 text-green-500" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </Button>
                              </div>
                              <Badge variant="secondary">{classroomStudents.length} elever</Badge>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(classroom);
                                }}
                                title="Rediger klasse"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={(e) => e.stopPropagation()}
                                    title="Nullstill coins for klassen"
                                  >
                                    {isResettingCoins === classroom.id ? (
                                      <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                      <RotateCcw className="w-4 h-4" />
                                    )}
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Nullstill coins?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Er du sikker på at du vil nullstille alle coins for klassen "{classroom.name}"? 
                                      Dette vil slette alle coins fra klassekassen og alle elevers personlige kontoer i denne klassen. 
                                      Denne handlingen kan ikke angres.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Avbryt</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleResetCoins(classroom.id, classroom.name)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      Nullstill coins
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-destructive hover:text-destructive"
                                    title="Slett klasse"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Slett klasse?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Er du sikker på at du vil slette klassen "{classroom.name}"? 
                                      Alle elever vil bli fjernet fra klassen. Denne handlingen kan ikke angres.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Avbryt</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteClassroom(classroom.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      {isDeleting ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                      ) : (
                                        'Slett klasse'
                                      )}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <div className="border-t px-4 py-3 bg-muted/30">
                            {classroomStudents.length === 0 ? (
                              <p className="text-sm text-muted-foreground text-center py-4">
                                Ingen elever i denne klassen ennå
                              </p>
                            ) : (
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Navn</TableHead>
                                    <TableHead>E-post</TableHead>
                                    <TableHead className="w-[100px]">Handling</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {classroomStudents.map((student) => (
                                    <TableRow key={student.id}>
                                      <TableCell className="font-medium">
                                        {student.studentName || 'Ukjent'}
                                      </TableCell>
                                      <TableCell className="text-muted-foreground">
                                        {student.studentEmail || '-'}
                                      </TableCell>
                                      <TableCell>
                                        <div className="flex items-center gap-1">
                                          <Button 
                                            variant="ghost" 
                                            size="sm"
                                            onClick={() => setMoveStudent({ student, fromClassroom: classroom.id })}
                                            title="Flytt til annen klasse"
                                          >
                                            <ArrowRightLeft className="w-4 h-4" />
                                          </Button>
                                          <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                                <UserMinus className="w-4 h-4" />
                                              </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                              <AlertDialogHeader>
                                                <AlertDialogTitle>Fjern elev?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                  Er du sikker på at du vil fjerne {student.studentName || 'denne eleven'} fra klassen?
                                                </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                <AlertDialogCancel>Avbryt</AlertDialogCancel>
                                                <AlertDialogAction
                                                  onClick={() => removeStudent({ studentId: student.studentId, classroomId: student.classroomId })}
                                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                  {isRemovingStudent ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                  ) : (
                                                    'Fjern elev'
                                                  )}
                                                </AlertDialogAction>
                                              </AlertDialogFooter>
                                            </AlertDialogContent>
                                          </AlertDialog>
                                        </div>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            )}
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Move Student Dialog */}
      <Dialog open={!!moveStudent} onOpenChange={() => { setMoveStudent(null); setTargetClassroomId(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Flytt elev til annen klasse</DialogTitle>
            <DialogDescription>
              Flytt {moveStudent?.student.studentName || 'eleven'} til en annen klasse
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Velg ny klasse</label>
              <Select value={targetClassroomId} onValueChange={setTargetClassroomId}>
                <SelectTrigger>
                  <SelectValue placeholder="Velg klasse" />
                </SelectTrigger>
                <SelectContent>
                  {classrooms
                    .filter(c => c.id !== moveStudent?.fromClassroom)
                    .map((classroom) => (
                      <SelectItem key={classroom.id} value={classroom.id}>
                        {classroom.name}
                      </SelectItem>
                    ))
                  }
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setMoveStudent(null); setTargetClassroomId(''); }}>
              Avbryt
            </Button>
            <Button 
              variant="gold" 
              onClick={handleMoveStudent} 
              disabled={!targetClassroomId || isMovingStudent}
            >
              {isMovingStudent ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Flytter...
                </>
              ) : (
                'Flytt elev'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default AdminClassrooms;
