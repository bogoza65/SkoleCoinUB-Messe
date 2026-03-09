import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import skolecoinTextLogo from '@/assets/skolecoin-text-new.png';
import skolecoinIcon from '@/assets/skolecoin-icon.png';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { SEOHead } from '@/components/SEOHead';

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

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await login(identifier, password);
      navigate('/app');
    } catch (error) {
      toast({
        title: 'Innlogging feilet',
        description: error instanceof Error ? error.message : 'Noe gikk galt',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEOHead 
        title="Logg inn | SkoleCoin"
        description="Logg inn på SkoleCoin med e-post eller brukernavn. Tilgang til elevportal, lærerportal og administrasjon."
      />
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
            Velkommen tilbake! Logg inn for å fortsette.
          </p>
        </motion.div>

        {/* Login form */}
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="identifier" className="text-sm font-medium">
                  E-post eller brukernavn
                </label>
                <Input
                  id="identifier"
                  type="text"
                  placeholder="f.eks. ola@skole.no eller olam"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Passord
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" variant="gold" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Logger inn...
                  </>
                ) : (
                  'Logg inn'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer info */}
        <div className="text-center text-xs text-muted-foreground space-y-1">
          <p>© 2025 SkoleCoin. Alle rettigheter reservert.</p>
          <p>
            <Link to="/personvern" className="underline hover:text-foreground transition-colors">Personvern</Link>
            {' · '}
            <Link to="/vilkar" className="underline hover:text-foreground transition-colors">Vilkår</Link>
          </p>
        </div>
      </motion.div>
    </div>
    </>
  );
};

export default Login;
