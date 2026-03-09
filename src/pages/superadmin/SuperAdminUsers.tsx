import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSuperAdmin } from '@/hooks/useSuperAdmin';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/Logo';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Users, ArrowLeft, GraduationCap, School, UserCog, Shield, LogOut, Search, MoreHorizontal, Trash2, Key, UserPen } from 'lucide-react';
import { useEffect } from 'react';

const roleLabels: Record<string, string> = {
  student: 'Elev',
  teacher: 'Lærer',
  admin: 'Administrator',
};

const roleIcons: Record<string, React.ReactNode> = {
  student: <GraduationCap className="h-4 w-4" />,
  teacher: <School className="h-4 w-4" />,
  admin: <UserCog className="h-4 w-4" />,
};

const roleBadgeVariants: Record<string, 'default' | 'secondary' | 'outline'> = {
  student: 'secondary',
  teacher: 'default',
  admin: 'outline',
};

const SuperAdminUsers = () => {
  const { user, logout, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { 
    isSuperAdmin, 
    schools,
    users, 
    isLoadingUsers,
    isLoadingSchools,
    createUser, 
    isCreatingUser,
    updateUserSchool,
    updateUserRole,
    deleteUser,
    isDeletingUser,
    updatePassword,
    isUpdatingPassword,
  } = useSuperAdmin();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [schoolFilter, setSchoolFilter] = useState<string>('all');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student' as 'student' | 'teacher' | 'admin',
    schoolId: '',
  });

  // Delete user state
  const [deleteTarget, setDeleteTarget] = useState<{ userId: string; name: string } | null>(null);

  // Edit user state
  const [editTarget, setEditTarget] = useState<{ userId: string; name: string; role: string; schoolId: string | null } | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editSchoolId, setEditSchoolId] = useState('');

  // Reset password state
  const [passwordTarget, setPasswordTarget] = useState<{ userId: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/superadmin/users');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!authLoading && user && !isSuperAdmin) {
      navigate('/');
    }
  }, [user, authLoading, isSuperAdmin, navigate]);

  if (authLoading || isLoadingUsers || isLoadingSchools) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.schoolId) return;

    createUser({
      name: formData.name.trim(),
      email: formData.email.trim(),
      password: formData.password,
      role: formData.role,
      schoolId: formData.schoolId,
    }, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setFormData({ name: '', email: '', password: '', role: 'student', schoolId: '' });
      },
    });
  };

  const handleEditOpen = (u: { userId: string; name: string; role: string; schoolId: string | null }) => {
    setEditTarget(u);
    setEditRole(u.role);
    setEditSchoolId(u.schoolId || '');
  };

  const handleEditSave = () => {
    if (!editTarget) return;
    if (editRole !== editTarget.role) {
      updateUserRole({ userId: editTarget.userId, role: editRole as 'student' | 'teacher' | 'admin' });
    }
    if (editSchoolId && editSchoolId !== editTarget.schoolId) {
      updateUserSchool({ userId: editTarget.userId, schoolId: editSchoolId });
    }
    setEditTarget(null);
  };

  const handleResetPassword = () => {
    if (!passwordTarget || !newPassword || newPassword.length < 6) return;
    updatePassword({ userId: passwordTarget.userId, newPassword }, {
      onSuccess: () => {
        setPasswordTarget(null);
        setNewPassword('');
      },
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteUser(deleteTarget.userId, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesSchool = schoolFilter === 'all' || u.schoolId === schoolFilter;
    return matchesSearch && matchesRole && matchesSchool;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo size="sm" />
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-gold" />
              <span className="font-semibold">Super Admin</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              <LogOut className="h-4 w-4 mr-2" />
              Logg ut
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/superadmin">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Tilbake
            </Link>
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Users className="h-8 w-8 text-gold" />
              Brukere
            </h1>
            <p className="text-muted-foreground">Administrer alle brukere i systemet</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gold" disabled={schools.length === 0}>
                <Plus className="h-4 w-4 mr-2" />
                Ny bruker
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Opprett ny bruker</DialogTitle>
                <DialogDescription>
                  Fyll inn informasjon om den nye brukeren.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Navn *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ola Nordmann"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">E-post *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ola@skole.no"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Passord *</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 tegn"
                    minLength={6}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Rolle *</Label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) => setFormData({ ...formData, role: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg rolle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Elev</SelectItem>
                      <SelectItem value="teacher">Lærer</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="school">Skole *</Label>
                  <Select
                    value={formData.schoolId}
                    onValueChange={(value) => setFormData({ ...formData, schoolId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg skole" />
                    </SelectTrigger>
                    <SelectContent>
                      {schools.map(school => (
                        <SelectItem key={school.id} value={school.id}>
                          {school.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Avbryt
                  </Button>
                  <Button type="submit" variant="gold" disabled={isCreatingUser}>
                    {isCreatingUser && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Opprett
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {schools.length === 0 && (
          <Card className="border-yellow-500/50 bg-yellow-500/10">
            <CardContent className="py-4">
              <p className="text-sm">
                Du må opprette minst én skole før du kan opprette brukere.{' '}
                <Link to="/superadmin/schools" className="text-gold underline">
                  Gå til skoler
                </Link>
              </p>
            </CardContent>
          </Card>
        )}

        {/* Filtre */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Søk etter navn eller e-post..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrer på rolle" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle roller</SelectItem>
              <SelectItem value="student">Elever</SelectItem>
              <SelectItem value="teacher">Lærere</SelectItem>
              <SelectItem value="admin">Administratorer</SelectItem>
            </SelectContent>
          </Select>
          <Select value={schoolFilter} onValueChange={setSchoolFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filtrer på skole" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Alle skoler</SelectItem>
              {schools.map(school => (
                <SelectItem key={school.id} value={school.id}>
                  {school.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Alle brukere ({filteredUsers.length})</CardTitle>
            <CardDescription>Oversikt over alle registrerte brukere</CardDescription>
          </CardHeader>
          <CardContent>
            {filteredUsers.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  {users.length === 0 ? 'Ingen brukere opprettet ennå' : 'Ingen brukere matcher søket'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Navn</TableHead>
                    <TableHead>E-post</TableHead>
                    <TableHead>Rolle</TableHead>
                    <TableHead>Skole</TableHead>
                    <TableHead>Opprettet</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Badge variant={roleBadgeVariants[u.role]} className="gap-1">
                          {roleIcons[u.role]}
                          {roleLabels[u.role]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {u.schoolName || (
                          <span className="text-muted-foreground">Ingen skole</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {u.createdAt.toLocaleDateString('nb-NO')}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditOpen({ userId: u.userId, name: u.name, role: u.role, schoolId: u.schoolId })}>
                              <UserPen className="h-4 w-4 mr-2" />
                              Rediger
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setPasswordTarget({ userId: u.userId, name: u.name })}>
                              <Key className="h-4 w-4 mr-2" />
                              Tilbakestill passord
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setDeleteTarget({ userId: u.userId, name: u.name })}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Slett bruker
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Edit User Dialog */}
      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rediger {editTarget?.name}</DialogTitle>
            <DialogDescription>Endre rolle eller skole for brukeren.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rolle</Label>
              <Select value={editRole} onValueChange={setEditRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Elev</SelectItem>
                  <SelectItem value="teacher">Lærer</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Skole</Label>
              <Select value={editSchoolId} onValueChange={setEditSchoolId}>
                <SelectTrigger>
                  <SelectValue placeholder="Velg skole" />
                </SelectTrigger>
                <SelectContent>
                  {schools.map(school => (
                    <SelectItem key={school.id} value={school.id}>
                      {school.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditTarget(null)}>Avbryt</Button>
            <Button variant="gold" onClick={handleEditSave}>Lagre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={!!passwordTarget} onOpenChange={() => { setPasswordTarget(null); setNewPassword(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tilbakestill passord for {passwordTarget?.name}</DialogTitle>
            <DialogDescription>Skriv inn et nytt passord for brukeren.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="newPassword">Nytt passord</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 tegn"
              minLength={6}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setPasswordTarget(null); setNewPassword(''); }}>Avbryt</Button>
            <Button variant="gold" onClick={handleResetPassword} disabled={isUpdatingPassword || newPassword.length < 6}>
              {isUpdatingPassword && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Oppdater passord
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete User AlertDialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slett bruker permanent?</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil slette {deleteTarget?.name}? Denne handlingen kan ikke angres.
              All data knyttet til brukeren vil bli slettet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeletingUser}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingUser && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Slett permanent
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SuperAdminUsers;
