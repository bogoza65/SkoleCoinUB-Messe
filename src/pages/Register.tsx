import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CoinIcon } from '@/components/CoinIcon';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SEOHead } from '@/components/SEOHead';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await register(name, email, password);
      toast({
        title: 'Velkommen!',
        description: 'Kontoen din er opprettet. Du er registrert som elev.',
      });
      navigate('/app');
    } catch (error) {
      toast({
        title: 'Registrering feilet',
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
        title="Opprett konto | SkoleCoin"
        description="Registrer deg på SkoleCoin og bli en del av din skoles belønningssystem. Enkelt og raskt å komme i gang."
      />
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <CoinIcon size="lg" animated />
          </Link>
          <h1 className="text-2xl font-bold text-foreground">
            Opprett konto på <span className="text-gold-gradient">SkoleCoin</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Registrer deg for å komme i gang.
          </p>
        </div>

        {/* Registration form */}
        <Card>
          <CardHeader>
            <CardTitle>Registrer deg</CardTitle>
            <CardDescription>
              Fyll ut skjemaet for å opprette din konto. Alle nye brukere starter som elever.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Form fields */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium">
                    Fullt navn
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Ola Nordmann"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium">
                    E-post
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="din@epost.no"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                    placeholder="Minimum 6 tegn"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <Button type="submit" variant="gold" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Oppretter konto...
                  </>
                ) : (
                  'Opprett konto'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Login link */}
        <p className="text-center text-sm text-muted-foreground">
          Har du allerede konto?{' '}
          <Link to="/login" className="text-gold hover:underline font-medium">
            Logg inn
          </Link>
        </p>
      </div>
    </div>
    </>
  );
};

export default Register;