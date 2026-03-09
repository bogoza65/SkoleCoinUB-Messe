import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useSuperAdmin } from '@/hooks/useSuperAdmin';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { Loader2, Building2, Users, GraduationCap, UserCog, LogOut, School, Shield } from 'lucide-react';

const SuperAdminDashboard = () => {
  const { user, logout, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { isSuperAdmin, schools, users, isLoadingSchools, isLoadingUsers } = useSuperAdmin();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?redirect=/superadmin');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!authLoading && user && !isSuperAdmin) {
      navigate('/');
    }
  }, [user, authLoading, isSuperAdmin, navigate]);

  if (authLoading || isLoadingSchools || isLoadingUsers) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
      </div>
    );
  }

  if (!isSuperAdmin) {
    return null;
  }

  const stats = {
    totalSchools: schools.length,
    totalUsers: users.length,
    totalStudents: users.filter(u => u.role === 'student').length,
    totalTeachers: users.filter(u => u.role === 'teacher').length,
    totalAdmins: users.filter(u => u.role === 'admin').length,
  };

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

      <main className="container mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
          <p className="text-muted-foreground">Administrer alle skoler og brukere i SkoleCoin</p>
        </div>

        {/* Statistikk */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Totalt skoler</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-gold" />
                <span className="text-2xl font-bold">{stats.totalSchools}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Totalt brukere</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                <span className="text-2xl font-bold">{stats.totalUsers}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Elever</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-green-500" />
                <span className="text-2xl font-bold">{stats.totalStudents}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Lærere</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <School className="h-5 w-5 text-purple-500" />
                <span className="text-2xl font-bold">{stats.totalTeachers}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Administratorer</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <UserCog className="h-5 w-5 text-orange-500" />
                <span className="text-2xl font-bold">{stats.totalAdmins}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Hurtiglenker */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:border-gold/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-gold" />
                Administrer skoler
              </CardTitle>
              <CardDescription>
                Opprett nye skoler, rediger eksisterende og se statistikk
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="gold" asChild className="w-full">
                <Link to="/superadmin/schools">Gå til skoler</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:border-gold/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-gold" />
                Administrer brukere
              </CardTitle>
              <CardDescription>
                Opprett lærere, elever og administratorer for alle skoler
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="gold" asChild className="w-full">
                <Link to="/superadmin/users">Gå til brukere</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Nylige skoler */}
        <Card>
          <CardHeader>
            <CardTitle>Nylige skoler</CardTitle>
            <CardDescription>De siste 5 opprettede skolene</CardDescription>
          </CardHeader>
          <CardContent>
            {schools.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">Ingen skoler opprettet ennå</p>
            ) : (
              <div className="space-y-2">
                {schools.slice(0, 5).map(school => (
                  <div key={school.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium">{school.name}</p>
                      <p className="text-sm text-muted-foreground">{school.address || 'Ingen adresse'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{school.userCount} brukere</p>
                      <p className="text-xs text-muted-foreground">
                        {school.createdAt.toLocaleDateString('nb-NO')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default SuperAdminDashboard;
