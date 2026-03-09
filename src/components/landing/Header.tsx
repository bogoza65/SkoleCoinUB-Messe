import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';

export const Header = () => {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <Logo size="sm" />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#hvordan" className="text-muted-foreground hover:text-foreground transition-colors">
            Hvordan det funker
          </a>
          <a href="#fordeler" className="text-muted-foreground hover:text-foreground transition-colors">
            Fordeler
          </a>
          <a href="#sikkerhet" className="text-muted-foreground hover:text-foreground transition-colors">
            Sikkerhet
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link to="/login">Logg inn</Link>
          </Button>
          <Button variant="gold" asChild>
            <Link to="/register">Kom i gang</Link>
          </Button>
        </div>
      </div>
    </header>
  );
};
