import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import { BulkImportDialog } from '@/components/admin/BulkImportDialog';
import { UserPlus, Users, GraduationCap, User, Shield, Loader2, MoreHorizontal, Pencil, Key, UserX, Trash2, UserCheck } from 'lucide-react';
import { UserRole } from '@/lib/types';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const roleLabels: Record<UserRole, string> = {
  student: 'Elev',
  teacher: 'Lærer',
  admin: 'Admin',
  superadmin: 'Super Admin',
};

const roleIcons: Record<UserRole, typeof User> = {
  student: GraduationCap,
  teacher: User,
  admin: Shield,
  superadmin: Shield,
};

// Roles that can be assigned by regular admins (excludes superadmin)
type AssignableRole = 'student' | 'teacher' | 'admin';

const AdminUsers = () => {
  const { users, isLoading, createUser, isCreating, updateRole, isUpdatingRole, refetch } = useAdminUsers();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'student' as AssignableRole,
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [classroomFilter, setClassroomFilter] = useState<string>('all');

  // Edit user state
  const [editUser, setEditUser] = useState<{ id: string; name: string; email: string; role: UserRole } | null>(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: 'student' as AssignableRole });

  // Reset password state
  const [resetPasswordUser, setResetPasswordUser] = useState<{ id: string; name: string } | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResettingPassword, setIsResettingPassword] = useState(false);

  // Delete/Deactivate state
  const [deleteUser, setDeleteUser] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [toggleActiveUser, setToggleActiveUser] = useState<{ id: string; name: string; isActive: boolean } | null>(null);
  const [isTogglingActive, setIsTogglingActive] = useState(false);

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createUser(formData, {
      onSuccess: () => {
        setIsDialogOpen(false);
        setFormData({ email: '', password: '', name: '', role: 'student' as AssignableRole });
      },
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;

    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ name: editForm.name, email: editForm.email })
        .eq('user_id', editUser.id);

      if (profileError) throw profileError;

      // Update role if changed
      if (editForm.role !== editUser.role) {
        updateRole({ userId: editUser.id, role: editForm.role });
      }

      toast.success('Bruker oppdatert!');
      refetch();
      setEditUser(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke oppdatere bruker');
    }
  };

  const handleResetPassword = async () => {
    if (!resetPasswordUser || !newPassword) return;

    setIsResettingPassword(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-update-password', {
        body: { userId: resetPasswordUser.id, newPassword },
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      toast.success('Passord tilbakestilt!');
      setResetPasswordUser(null);
      setNewPassword('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke tilbakestille passord');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteUser) return;

    setIsDeletingUser(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-delete-user', {
        body: { userId: deleteUser.id },
      });

      if (error) {
        // supabase functions.invoke wraps non-2xx as FunctionsHttpError
        // The actual error body is in error.context
        let errorMsg = 'Kunne ikke slette bruker';
        try {
          const errorBody = typeof error.context === 'object' ? error.context : JSON.parse(error.message);
          errorMsg = errorBody?.error || errorMsg;
        } catch {
          // Try reading the response body from the error
          if (error.message && !error.message.includes('non-2xx')) {
            errorMsg = error.message;
          }
        }
        throw new Error(errorMsg);
      }
      
      if (data?.error) {
        throw new Error(data.error);
      }

      toast.success('Bruker slettet!');
      refetch();
      setDeleteUser(null);
    } catch (error) {
      console.error('Delete user error:', error);
      toast.error(error instanceof Error ? error.message : 'Kunne ikke slette bruker');
    } finally {
      setIsDeletingUser(false);
    }
  };

  const handleToggleActive = async () => {
    if (!toggleActiveUser) return;

    setIsTogglingActive(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !toggleActiveUser.isActive })
        .eq('user_id', toggleActiveUser.id);

      if (error) throw error;

      toast.success(toggleActiveUser.isActive ? 'Bruker deaktivert!' : 'Bruker aktivert!');
      refetch();
      setToggleActiveUser(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kunne ikke endre brukerstatus');
    } finally {
      setIsTogglingActive(false);
    }
  };

  const openEditDialog = (user: { id: string; name: string; email: string; role: UserRole }) => {
    setEditUser(user);
    // Cast to AssignableRole, defaulting to 'student' if somehow superadmin
    const assignableRole = user.role === 'superadmin' ? 'admin' : user.role;
    setEditForm({ name: user.name, email: user.email, role: assignableRole });
  };

  const studentCount = users.filter(u => u.role === 'student').length;
  const teacherCount = users.filter(u => u.role === 'teacher').length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Brukere</h1>
            <p className="text-muted-foreground">Administrer brukere på din skole</p>
          </div>
          <div className="flex items-center gap-2">
            <BulkImportDialog />
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="gold">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Ny bruker
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Opprett ny bruker</DialogTitle>
                  <DialogDescription>
                    Fyll ut informasjonen for å opprette en ny bruker.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Navn</label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ola Nordmann"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">E-post</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="ola@skole.no"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Passord</label>
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Minst 6 tegn"
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Rolle</label>
                    <Select
                      value={formData.role}
                      onValueChange={(value: AssignableRole) => setFormData({ ...formData, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Elev</SelectItem>
                        <SelectItem value="teacher">Lærer</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" variant="gold" className="w-full" disabled={isCreating}>
                    {isCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Oppretter...
                      </>
                    ) : (
                      'Opprett bruker'
                    )}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-gold/10">
                <Users className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.length}</p>
                <p className="text-sm text-muted-foreground">Totalt brukere</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-blue-500/10">
                <GraduationCap className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{studentCount}</p>
                <p className="text-sm text-muted-foreground">Elever</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-4 pt-6">
              <div className="p-3 rounded-full bg-green-500/10">
                <User className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{teacherCount}</p>
                <p className="text-sm text-muted-foreground">Lærere</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users table */}
        <Card>
          <CardHeader>
            <CardTitle>Alle brukere</CardTitle>
            <CardDescription>Liste over alle brukere på skolen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Søk etter navn eller e-post..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filtrer rolle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle roller</SelectItem>
                  <SelectItem value="student">Elever</SelectItem>
                  <SelectItem value="teacher">Lærere</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : (
              <>
                <div className="text-sm text-muted-foreground">
                  Viser {filteredUsers.length} av {users.length} brukere
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Navn</TableHead>
                      <TableHead>E-post</TableHead>
                      <TableHead>Rolle</TableHead>
                      <TableHead>Opprettet</TableHead>
                      <TableHead className="w-[60px]">Handlinger</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => {
                      const RoleIcon = roleIcons[user.role];
                      return (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="gap-1">
                              <RoleIcon className="w-3 h-3" />
                              {roleLabels[user.role]}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {user.createdAt.toLocaleDateString('nb-NO')}
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Rediger bruker
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setResetPasswordUser({ id: user.id, name: user.name })}>
                                  <Key className="w-4 h-4 mr-2" />
                                  Tilbakestill passord
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => setToggleActiveUser({ id: user.id, name: user.name, isActive: true })}
                                  className="text-amber-600"
                                >
                                  <UserX className="w-4 h-4 mr-2" />
                                  Deaktiver bruker
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => setDeleteUser({ id: user.id, name: user.name })}
                                  className="text-destructive"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Slett bruker
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rediger bruker</DialogTitle>
            <DialogDescription>Oppdater brukerens informasjon</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Navn</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>E-post</Label>
              <Input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Rolle</Label>
              <Select
                value={editForm.role}
                onValueChange={(value: AssignableRole) => setEditForm({ ...editForm, role: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Elev</SelectItem>
                  <SelectItem value="teacher">Lærer</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditUser(null)}>
                Avbryt
              </Button>
              <Button type="submit" variant="gold" disabled={isUpdatingRole}>
                Lagre endringer
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Reset Password Dialog */}
      <Dialog open={!!resetPasswordUser} onOpenChange={() => { setResetPasswordUser(null); setNewPassword(''); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tilbakestill passord</DialogTitle>
            <DialogDescription>
              Sett nytt passord for {resetPasswordUser?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nytt passord</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minst 6 tegn"
                minLength={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setResetPasswordUser(null); setNewPassword(''); }}>
              Avbryt
            </Button>
            <Button variant="gold" onClick={handleResetPassword} disabled={isResettingPassword || newPassword.length < 6}>
              {isResettingPassword ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Tilbakestiller...
                </>
              ) : (
                'Tilbakestill passord'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toggle Active AlertDialog */}
      <AlertDialog open={!!toggleActiveUser} onOpenChange={() => setToggleActiveUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {toggleActiveUser?.isActive ? 'Deaktiver bruker?' : 'Aktiver bruker?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {toggleActiveUser?.isActive
                ? `Er du sikker på at du vil deaktivere ${toggleActiveUser?.name}? Brukeren vil ikke kunne logge inn.`
                : `Er du sikker på at du vil aktivere ${toggleActiveUser?.name}? Brukeren vil kunne logge inn igjen.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={handleToggleActive} disabled={isTogglingActive}>
              {isTogglingActive ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : toggleActiveUser?.isActive ? (
                'Deaktiver'
              ) : (
                'Aktiver'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete User AlertDialog */}
      <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slett bruker permanent?</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil slette {deleteUser?.name}? Denne handlingen kan ikke angres.
              All data knyttet til brukeren vil bli slettet.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteUser} 
              disabled={isDeletingUser}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingUser ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Slett bruker'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
};

export default AdminUsers;
