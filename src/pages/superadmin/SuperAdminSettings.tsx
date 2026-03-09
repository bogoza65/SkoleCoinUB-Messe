import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useChangePassword } from '@/hooks/useChangePassword';
import { Settings, Lock, Shield, Globe, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const SuperAdminSettings = () => {
  const { changePassword, isLoading: isChangingPassword } = useChangePassword();
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [platformSettings, setPlatformSettings] = useState({
    maintenanceMode: false,
    maxCoinsPerDay: 100,
    allowNewSchools: true,
  });

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await changePassword(passwordForm);
    if (success) {
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Shield className="w-8 h-8 text-gold" />
            <div>
              <h1 className="text-xl font-bold">Super Admin</h1>
              <p className="text-sm text-muted-foreground">SkoleCoin Plattforminnstillinger</p>
            </div>
          </div>
          <nav className="flex items-center gap-4">
            <Link to="/superadmin" className="text-sm hover:text-gold transition-colors">Dashboard</Link>
            <Link to="/superadmin/schools" className="text-sm hover:text-gold transition-colors">Skoler</Link>
            <Link to="/superadmin/users" className="text-sm hover:text-gold transition-colors">Brukere</Link>
            <Link to="/superadmin/settings" className="text-sm text-gold font-medium">Innstillinger</Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-3xl space-y-8">
        {/* Page Title */}
        <div>
          <h2 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Settings className="w-8 h-8 text-gold" />
            Plattforminnstillinger
          </h2>
          <p className="text-muted-foreground mt-1">
            Globale innstillinger for hele SkoleCoin-plattformen
          </p>
        </div>

        {/* Password Change */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-gold" />
              Endre passord
            </CardTitle>
            <CardDescription>
              Oppdater passordet ditt for å holde kontoen sikker
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nytt passord</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  placeholder="Minst 6 tegn"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Bekreft nytt passord</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  placeholder="Gjenta passordet"
                  required
                  minLength={6}
                />
              </div>
              <Button type="submit" variant="gold" disabled={isChangingPassword}>
                {isChangingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Endrer...
                  </>
                ) : (
                  'Endre passord'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Global Platform Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-gold" />
              Globale innstillinger
            </CardTitle>
            <CardDescription>
              Disse innstillingene påvirker hele plattformen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Maintenance Mode */}
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <p className="font-medium">Vedlikeholdsmodus</p>
                <p className="text-sm text-muted-foreground">
                  Deaktiver tilgang for vanlige brukere under vedlikehold
                </p>
              </div>
              <Switch
                checked={platformSettings.maintenanceMode}
                onCheckedChange={(checked) => 
                  setPlatformSettings({ ...platformSettings, maintenanceMode: checked })
                }
              />
            </div>

            {/* Allow New Schools */}
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <p className="font-medium">Tillat nye skoler</p>
                <p className="text-sm text-muted-foreground">
                  Tillat registrering av nye skoler på plattformen
                </p>
              </div>
              <Switch
                checked={platformSettings.allowNewSchools}
                onCheckedChange={(checked) => 
                  setPlatformSettings({ ...platformSettings, allowNewSchools: checked })
                }
              />
            </div>

            {/* Max Coins Per Day */}
            <div className="p-4 border border-border rounded-lg space-y-3">
              <div className="space-y-1">
                <p className="font-medium">Maks coins per dag per elev</p>
                <p className="text-sm text-muted-foreground">
                  Begrens hvor mange coins en elev kan motta per dag
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={1000}
                  value={platformSettings.maxCoinsPerDay}
                  onChange={(e) => 
                    setPlatformSettings({ ...platformSettings, maxCoinsPerDay: parseInt(e.target.value) || 100 })
                  }
                  className="w-24"
                />
                <span className="text-sm text-muted-foreground">coins</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminSettings;
