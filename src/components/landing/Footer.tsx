import { Link } from 'react-router-dom';
import { CoinIcon } from '@/components/CoinIcon';
import { Mail, MapPin, Phone } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-16">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <CoinIcon size="sm" />
              <span className="text-xl font-bold">
                Skole<span className="text-gold">Coin</span>
              </span>
            </div>
            <p className="text-primary-foreground/70 text-sm">
              Et pedagogisk belønningssystem som motiverer elever til positive valg.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Lenker</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><a href="#hvordan" className="hover:text-primary-foreground transition-colors">Hvordan det funker</a></li>
              <li><a href="#fordeler" className="hover:text-primary-foreground transition-colors">Fordeler</a></li>
              <li><a href="#sikkerhet" className="hover:text-primary-foreground transition-colors">Sikkerhet</a></li>
              <li><Link to="/personvern" className="hover:text-primary-foreground transition-colors">Personvern</Link></li>
              <li><Link to="/vilkar" className="hover:text-primary-foreground transition-colors">Vilkår</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4">Kontakt</h4>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <a href="mailto:kontakt@skolecoin.no" className="hover:text-primary-foreground transition-colors">
                  kontakt@skolecoin.no
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span>+47 123 45 678</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>Oslo, Norge</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8 text-center text-sm text-primary-foreground/50">
          <p>© {new Date().getFullYear()} SkoleCoin. Alle rettigheter reservert.</p>
        </div>
      </div>
    </footer>
  );
};
