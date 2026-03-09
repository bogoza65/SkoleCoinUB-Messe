import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useChangePassword } from '@/hooks/useChangePassword';
import { Settings, Loader2, Lock } from 'lucide-react';

const TeacherSettings = () => {
  const { changePassword, isLoading: isChangingPassword } = useChangePassword();
  const [passwordForm, setPasswordForm] = useState({ newPassword: '', confirmPassword: '' });

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await changePassword(passwordForm);
    if (success) {
      setPasswordForm({ newPassword: '', confirmPassword: '' });
    }
  };

  return (
    <AppLayout requiredRole="teacher">
      <div className="space-y-8 max-w-3xl">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Settings className="w-8 h-8 text-gold" />
            Innstillinger
          </h1>
          <p className="text-muted-foreground mt-1">
            Administrer kontoinnstillinger
          </p>
        </div>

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
      </div>
    </AppLayout>
  );
};

export default TeacherSettings;
