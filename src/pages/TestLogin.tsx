import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/lib/types';
import { User, GraduationCap, Shield, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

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

// Animated floating shapes for background
const FloatingShape = ({ 
  className, 
  delay = 0, 
  duration = 20,
  size = 200 
}: { 
  className?: string; 
  delay?: number; 
  duration?: number;
  size?: number;
}) => (
  <motion.div
    className={`absolute rounded-full opacity-20 blur-3xl ${className}`}
    style={{ width: size, height: size }}
    animate={{
      x: [0, 30, -20, 10, 0],
      y: [0, -40, 20, -10, 0],
      scale: [1, 1.1, 0.95, 1.05, 1],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

const TestLogin = () => {
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleTestLogin = async (role: UserRole) => {
    setLoadingRole(role);
    const account = TEST_ACCOUNTS[role];
    
    try {
      await login(account.email, account.password);
      navigate('/app');
    } catch (error) {
      // If real login fails, fall back to demo mode
      console.log('Test login failed, using demo mode');
      loginAsDemo(role);
      navigate('/app');
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gold gradient shapes */}
        <FloatingShape 
          className="bg-gold top-10 left-10" 
          size={300} 
          duration={25}
        />
        <FloatingShape 
          className="bg-gold/80 bottom-20 right-20" 
          size={250} 
          delay={2}
          duration={30}
        />
        <FloatingShape 
          className="bg-primary top-1/3 right-1/4" 
          size={200} 
          delay={4}
          duration={22}
        />
        <FloatingShape 
          className="bg-gold/60 bottom-1/3 left-1/4" 
          size={180} 
          delay={6}
          duration={28}
        />
        
        {/* Subtle grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(to right, currentColor 1px, transparent 1px),
              linear-gradient(to bottom, currentColor 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        
        {/* Radial gradient overlay */}
        <div className="absolute inset-0 bg-gradient-radial from-transparent via-background/50 to-background" />
      </div>

      <motion.div 
        className="w-full max-w-md space-y-8 relative z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {/* Logo */}
        <motion.div 
          className="text-center flex flex-col items-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Link to="/" className="flex flex-col items-center mb-8">
            <img src={skolecoinIcon} alt="SkoleCoin" className="h-16 w-auto" />
            <img src={skolecoinTextLogo} alt="SkoleCoin" className="h-8 w-auto mt-1" />
          </Link>
          <p className="text-muted-foreground">
            Testmiljø for utvikling
          </p>
        </motion.div>

        {/* Test accounts */}
        <Card className="border-gold/30 bg-gold/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <span className="text-gold">⚡</span> Test-kontoer
            </CardTitle>
            <CardDescription>Klikk for å logge inn med en testkonto:</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {(['student', 'teacher', 'admin'] as UserRole[]).map((role) => {
                const Icon = roleIcons[role];
                const account = TEST_ACCOUNTS[role];
                const isRoleLoading = loadingRole === role;
                
                return (
                  <Button
                    key={role}
                    variant="outline"
                    className="flex flex-col h-auto py-3 gap-1 hover:border-gold hover:bg-gold/10"
                    onClick={() => handleTestLogin(role)}
                    disabled={loadingRole !== null}
                  >
                    {isRoleLoading ? (
                      <Loader2 className="w-5 h-5 text-gold animate-spin" />
                    ) : (
                      <Icon className="w-5 h-5 text-gold" />
                    )}
                    <span className="text-xs font-medium">{account.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Back to login link */}
        <div className="text-center">
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Tilbake til vanlig innlogging
          </Link>
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-muted-foreground">
          <p>© 2025 SkoleCoin. Kun for testing.</p>
        </div>
      </motion.div>
    </div>
  );
};

export default TestLogin;
