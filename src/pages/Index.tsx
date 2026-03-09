import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CoinIcon } from '@/components/CoinIcon';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import skolecoinText from '@/assets/skolecoin-text-new.png';
import { SEOHead } from '@/components/SEOHead';

const Index = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      navigate('/app');
    }
  }, [user, isLoading, navigate]);

  return (
    <>
      <SEOHead 
        title="SkoleCoin | Digitalt belønningssystem for skoler"
        description="SkoleCoin er det digitale belønningssystemet for skoler. Lærere gir coins for innsats og gode valg, elever ser progresjon og løser inn belønninger."
      />
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 text-center">
        {/* Logo icon + text separately, stacked vertically */}
        <div className="flex flex-col items-center">
          <CoinIcon size="2xl" />
          <img 
            src={skolecoinText} 
            alt="SkoleCoin" 
            className="h-12 md:h-14 object-contain mt-4"
          />
          <p className="text-muted-foreground text-lg mt-4">
            Din skoles belønningsportal
          </p>
        </div>

        {/* Action buttons */}
        <div className="space-y-4 pt-8">
          <Link to="/login" className="block">
            <Button variant="gold" size="lg" className="w-full text-lg py-6">
              Logg inn
            </Button>
          </Link>
        </div>

        {/* Footer */}
        <p className="text-sm text-muted-foreground pt-8">
          Kontakt din skoleadministrator for å få tilgang.
        </p>
        
        <p className="text-sm text-muted-foreground mt-2">
          Vil du ha SkoleCoin på din skole?{' '}
          <Link 
            to="/for-skoler" 
            className="text-gold hover:text-gold/80 underline transition-colors"
          >
            Les mer
          </Link>
        </p>

      </div>
    </div>
    </>
  );
};

export default Index;
