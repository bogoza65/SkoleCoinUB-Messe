import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useChangePassword } from '@/hooks/useChangePassword';
import { useClassrooms } from '@/hooks/useClassrooms';
import { Settings, Lock, Bot, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const AdminSettings = () => {
  const { changePassword, isLoading: isChangingPassword } = useChangePassword();
  const { classrooms, updateClassroom, isUpdating } = useClassrooms();
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [globalFridaEnabled, setGlobalFridaEnabled] = useState(true);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await changePassword(passwordForm);
    if (success) {
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }
  };

  const handleGlobalFridaToggle = async (enabled: boolean) => {
    setGlobalFridaEnabled(enabled);
    // Update all classrooms
    for (const classroom of classrooms) {
      await updateClassroom({ id: classroom.id, fridaEnabled: enabled });
    }
    toast.success(enabled ? 'Frida aktivert for alle klasser' : 'Frida deaktivert for alle klasser');
  };

  return (
    <AppLayout requiredRole="admin">
      <div className="space-y-8 max-w-3xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Settings className="w-8 h-8 text-gold" />
            Innstillinger
          </h1>
          <p className="text-muted-foreground mt-1">
            Administrer skole- og kontoinnstillinger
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

        {/* System Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-gold" />
              Systeminnstillinger
            </CardTitle>
            <CardDescription>
              Globale innstillinger for hele skolen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="space-y-1">
                <p className="font-medium">Frida AI-assistent</p>
                <p className="text-sm text-muted-foreground">
                  Aktiver eller deaktiver Frida for alle klasser på skolen
                </p>
              </div>
              <div className="flex items-center gap-3">
                {isUpdating && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                <Label htmlFor="global-frida" className="text-sm text-muted-foreground">
                  {globalFridaEnabled ? 'På' : 'Av'}
                </Label>
                <Switch
                  id="global-frida"
                  checked={globalFridaEnabled}
                  onCheckedChange={handleGlobalFridaToggle}
                  disabled={isUpdating}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default AdminSettings;
