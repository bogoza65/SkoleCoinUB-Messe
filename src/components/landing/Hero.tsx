import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CoinIcon } from '@/components/CoinIcon';
import { ArrowRight, Sparkles } from 'lucide-react';

export const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gold/10 blur-3xl" />
      </div>

      <div className="container mx-auto px-6 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold/10 border border-gold/30 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold-dark">Pedagogisk belønningssystem for skoler</span>
          </div>

          {/* Main heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6 animate-fade-in-up">
            Belønn innsats, ansvar og{' '}
            <span className="text-gold-gradient">gode valg</span>{' '}
            i skolen
          </h1>

          {/* Subheading */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in-up delay-200">
            SkoleCoin er et digitalt poengsystem som motiverer elever til positiv adferd, 
            læring og samarbeid – på en rettferdig og transparent måte.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-fade-in-up delay-300">
            <Button variant="hero" size="xl" asChild>
              <Link to="/login" className="flex items-center gap-2">
                Prøv demo gratis
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <a href="#hvordan">Se hvordan det funker</a>
            </Button>
          </div>

          {/* Floating coins decoration */}
          <div className="relative flex justify-center items-center gap-8 animate-fade-in-up delay-400">
            <div className="opacity-60 transform -rotate-12">
              <CoinIcon size="lg" />
            </div>
            <div className="transform scale-125 balance-glow">
              <CoinIcon size="2xl" />
            </div>
            <div className="opacity-60 transform rotate-12">
              <CoinIcon size="lg" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
