import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/types';
import { User, GraduationCap, Shield, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const TEST_ACCOUNTS = {
  student: { email: 'elev@test.no', password: 'test123456', label: 'Elev' },
  teacher: { email: 'laerer@test.no', password: 'test123456', label: 'Lærer' },
  admin: { email: 'admin@test.no', password: 'test123456', label: 'Admin' },
};

const roleIcons = {
  student: GraduationCap,
  teacher: User,
  admin: Shield,
};

const TestLogin = () => {
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [setupDone, setSetupDone] = useState(false);
  const [settingUp, setSettingUp] = useState(true);
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Sign out any existing session and setup test data on mount
  useEffect(() => {
    const setup = async () => {
      try {
        // Clear any existing session first to keep test page isolated
        await supabase.auth.signOut();
        
        const { data, error } = await supabase.functions.invoke('setup-test-data');
        if (error) {
          console.warn('Setup failed, will use demo mode:', error);
        } else {
          console.log('Test data ready:', data);
          setSetupDone(true);
        }
      } catch (e) {
        console.warn('Setup error, will use demo mode:', e);
      } finally {
        setSettingUp(false);
      }
    };
    setup();
  }, []);

  const handleTestLogin = async (role: UserRole) => {
    setLoadingRole(role);
    const account = TEST_ACCOUNTS[role as keyof typeof TEST_ACCOUNTS];
    
    if (!account) {
      loginAsDemo(role);
      navigate('/app');
      setLoadingRole(null);
      return;
    }

    try {
      await login(account.email, account.password);
      navigate('/app');
    } catch (error) {
      console.log('Test login failed, using demo mode');
      loginAsDemo(role);
      navigate('/app');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      <motion.div 
        className="w-full max-w-md space-y-8 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Logo */}
        <div className="text-center flex flex-col items-center">
          <Link to="/" className="flex flex-col items-center mb-8">
            <img src={skolecoinIcon} alt="SkoleCoin" className="h-16 w-auto" />
            <img src={skolecoinTextLogo} alt="SkoleCoin" className="h-8 w-auto mt-1" />
          </Link>
          <p className="text-muted-foreground">
            Testmiljø – velg rolle for å logge inn
          </p>
        </div>

        {/* Setup status */}
        {settingUp && (
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Klargjør testdata...
          </div>
        )}

        {/* Test accounts */}
        <Card className="border-gold/30 bg-gold/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="text-gold">⚡</span> Velg rolle
            </CardTitle>
            <CardDescription>Klikk for å logge inn direkte:</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['student', 'teacher', 'admin'] as const).map((role) => {
                const Icon = roleIcons[role];
                const account = TEST_ACCOUNTS[role];
                const isRoleLoading = loadingRole === role;
                
                return (
                  <Button
                    key={role}
                    variant="outline"
                    className="flex flex-col h-auto py-4 gap-1 hover:border-gold hover:bg-gold/10"
                    onClick={() => handleTestLogin(role)}
                    disabled={loadingRole !== null || settingUp}
                  >
                    {isRoleLoading ? (
                      <Loader2 className="w-6 h-6 text-gold animate-spin" />
                    ) : (
                      <Icon className="w-6 h-6 text-gold" />
                    )}
                    <span className="text-sm font-medium">{account.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Back to landing */}
        <div className="text-center">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Tilbake til forsiden
          </Link>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          <p>© 2025 SkoleCoin. Kun for testing.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default TestLogin;
