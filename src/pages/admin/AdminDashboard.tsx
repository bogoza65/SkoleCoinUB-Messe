import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CoinIcon } from '@/components/CoinIcon';
import { useAdminStats } from '@/hooks/useAdminStats';
import { Building2, Users, Gift, Coins, TrendingUp, Clock, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const AdminDashboard = () => {
  const { data: stats, isLoading } = useAdminStats();

  return (
    <AppLayout requiredRole="admin">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Oversikt over skolen din</p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gold" />
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card variant="elevated">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gold/10 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-gold" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.totalUsers ?? 0}</p>
                    <p className="text-sm text-muted-foreground">Totalt brukere</p>
                  </div>
                </CardContent>
              </Card>
              <Card variant="elevated">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
                    <Coins className="w-6 h-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.totalCoinsAwarded ?? 0}</p>
                    <p className="text-sm text-muted-foreground">Coins tildelt</p>
                  </div>
                </CardContent>
              </Card>
              <Card variant="elevated">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
                    <Gift className="w-6 h-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.totalRewards ?? 0}</p>
                    <p className="text-sm text-muted-foreground">Belønninger</p>
                  </div>
                </CardContent>
              </Card>
              <Card variant="elevated">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.pendingRedemptions ?? 0}</p>
                    <p className="text-sm text-muted-foreground">Ventende forespørsler</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-gold" />
                    Statistikk
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Elever</span>
                    <span className="font-medium">{stats?.totalStudents ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Lærere</span>
                    <span className="font-medium">{stats?.totalTeachers ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Coins brukt</span>
                    <div className="flex items-center gap-1">
                      <CoinIcon size="sm" />
                      <span className="font-medium">{stats?.totalCoinsSpent ?? 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Hurtighandlinger</CardTitle>
                  <CardDescription>Administrer skolen din</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link to="/app/admin/users">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="w-4 h-4 mr-2" />
                      Administrer brukere
                    </Button>
                  </Link>
                  <Link to="/app/admin/rewards">
                    <Button variant="outline" className="w-full justify-start">
                      <Gift className="w-4 h-4 mr-2" />
                      Administrer belønninger
                    </Button>
                  </Link>
                  <Link to="/app/admin/school">
                    <Button variant="outline" className="w-full justify-start">
                      <Building2 className="w-4 h-4 mr-2" />
                      Skoleinnstillinger
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
};

export default AdminDashboard;
