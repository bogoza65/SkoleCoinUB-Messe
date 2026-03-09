import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Mail } from 'lucide-react';
import { CoinIcon } from '@/components/CoinIcon';

export const CTA = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <div className="relative bg-card border border-border p-12 md:p-16 text-center overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-gold/10 blur-3xl" />
          
          <div className="relative">
            <div className="flex justify-center mb-8">
              <CoinIcon size="xl" />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Klar til å prøve <span className="text-gold-gradient">SkoleCoin</span>?
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8">
              Start en gratis demo i dag og se hvordan SkoleCoin kan motivere elevene dine.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button variant="hero" size="xl" asChild>
                <Link to="/login" className="flex items-center gap-2">
                  Start demo
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <a href="mailto:kontakt@skolecoin.no" className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Be om pilot
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
