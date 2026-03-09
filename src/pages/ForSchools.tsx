import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CoinIcon } from '@/components/CoinIcon';
import { ArrowLeft, Mail, CheckCircle, Users, Trophy, BarChart3, Sparkles, MessageCircle, ShieldCheck } from 'lucide-react';
import skolecoinText from '@/assets/skolecoin-text-new.png';
import fridaAvatar from '@/assets/frida-avatar.png';
import { SEOHead } from '@/components/SEOHead';

const SectionDivider = () =>
<div className="flex items-center justify-center py-2">
    <div className="h-px w-16 bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
    <CoinIcon size="sm" />
    <div className="h-px w-16 bg-gradient-to-l from-transparent via-gold/30 to-transparent" />
  </div>;


const ForSchools = () => {
  const features = [
  {
    icon: Trophy,
    title: 'Belønn god innsats',
    description: 'Gi elevene digitale coins for gode valg, innsats og ansvar. Et belønningssystem som motiverer hele klassen.'
  },
  {
    icon: Users,
    title: 'Engasjer hele skolen',
    description: 'Lærere kan enkelt dele ut belønninger, og elever kan følge sin egen fremgang.'
  },
  {
    icon: BarChart3,
    title: 'Følg utviklingen',
    description: 'Administrasjonen får oversikt over aktivitet og kan tilpasse belønningssystemet.'
  },
  {
    icon: CheckCircle,
    title: 'Enkelt å komme i gang',
    description: 'Vi hjelper dere med oppsett og opplæring – helt kostnadsfritt i pilotperioden.'
  }];


  // FAQ JSON-LD for SEO (not shown visually)
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
      {
        "@type": "Question",
        "name": "Hva er et belønningssystem for skoler?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Et belønningssystem for skoler er en metode for å motivere elever gjennom positiv forsterkning. SkoleCoin digitaliserer dette ved å la lærere gi coins for god innsats, som elevene kan bruke på belønninger."
        }
      },
      {
        "@type": "Question",
        "name": "Hvordan fungerer SkoleCoin?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Lærere gir digitale coins til elever for god oppførsel, innsats og deltakelse. Elevene samler coins i sin lommebok og kan løse dem inn i belønninger som ekstra friminutt eller leksefri dag."
        }
      },
      {
        "@type": "Question",
        "name": "Er SkoleCoin gratis?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "SkoleCoin tilbyr en kostnadsfri pilotperiode for skoler som ønsker å prøve belønningssystemet. Ta kontakt på info@skolecoin.no for mer informasjon."
        }
      }]

    });
    document.head.appendChild(script);
    return () => {document.head.removeChild(script);};
  }, []);

  return (
    <>
      <SEOHead
        title="Belønningssystem for skoler | SkoleCoin"
        description="SkoleCoin er det digitale belønningssystemet for skoler. Belønn god innsats med coins, motiver elever med positiv forsterkning og følg utviklingen. Gratis pilotperiode." />

      <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Tilbake</span>
          </Link>
          <div className="flex items-center gap-2">
            <CoinIcon size="sm" />
            <img src={skolecoinText} alt="SkoleCoin" className="h-6 object-contain" />
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="py-12 md:py-16 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gold/5 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 text-center relative">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gold/20 blur-2xl rounded-full scale-150" />
              <CoinIcon size="2xl" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
            Belønningssystem for skoler
            <br />
            <span className="text-gold">som faktisk virker</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            SkoleCoin er et digitalt belønningssystem der lærere gir coins for innsats og gode valg. 
            Elevene følger sin progresjon og løser inn belønninger. Enkelt, engasjerende og motiverende.
          </p>
        </div>
      </section>

      <SectionDivider />

      {/* Features */}
      <section className="py-10 md:py-12 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-6">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-8">
            Slik fungerer belønningssystemet
          </h2>
          <div className="grid md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {features.map((feature) =>
              <Card key={feature.title} className="bg-card/80 backdrop-blur border-border hover:border-gold/30 transition-colors group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gold/10 rounded-xl group-hover:bg-gold/20 transition-colors">
                      <feature.icon className="w-6 h-6 text-gold" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              )}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Frida AI Section */}
      <section className="py-10 md:py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <Card className="bg-gradient-to-br from-card via-card to-gold/5 border-gold/20 overflow-hidden">
              <CardContent className="p-0">
                <div className="grid md:grid-cols-2 gap-0">
                  {/* Text content */}
                  <div className="p-6 md:p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-5 h-5 text-gold" />
                      <span className="text-sm font-medium text-gold uppercase tracking-wide">AI-assistent</span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                      Møt Frida – veileder, ikke fasit
                    </h2>
                    <p className="text-muted-foreground mb-4">
                      Frida er en AI-assistent som <strong className="text-foreground">aldri gir elevene svarene direkte</strong>. 
                      Hun veileder elevene til å tenke selv og finne løsninger på egen hånd – 
                      for bærekraftig læring i en AI-verden.
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-3 text-muted-foreground">
                        <ShieldCheck className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span><strong className="text-foreground">Veileder, ikke løser:</strong> Hjelper eleven å forstå oppgaven og finne veien selv</span>
                      </li>
                      <li className="flex items-start gap-3 text-muted-foreground">
                        <MessageCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span>Tilpasset for barn med enkle, korte svar</span>
                      </li>
                      <li className="flex items-start gap-3 text-muted-foreground">
                        <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span>Lærere kan aktivere/deaktivere per klasse</span>
                      </li>
                      <li className="flex items-start gap-3 text-muted-foreground">
                        <BarChart3 className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                        <span>AI-oppsummering for lærere om elevaktivitet</span>
                      </li>
                    </ul>
                  </div>
                  
                  {/* Frida visual */}
                  <div className="relative bg-gradient-to-br from-gold/10 to-gold/5 p-6 md:p-10 flex items-center justify-center">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold/20 via-transparent to-transparent" />
                    <div className="relative">
                      <div className="absolute inset-0 bg-gold/30 blur-3xl rounded-full scale-110" />
                      <img
                          src={fridaAvatar}
                          alt="Frida AI-assistent"
                          className="relative w-40 h-40 md:w-56 md:h-56 object-contain drop-shadow-2xl" />

                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* CTA section */}
      <section className="py-10 md:py-12 bg-gradient-to-t from-muted/30 to-background">
        <div className="container mx-auto px-6">
          <Card className="max-w-2xl mx-auto bg-card border-gold/20 shadow-xl shadow-gold/5">
            <CardContent className="p-8 md:p-10 text-center">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-gold/10 rounded-2xl">
                  <Mail className="w-7 h-7 text-gold" />
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                Klar til å prøve SkoleCoin?
              </h2>
              <p className="text-muted-foreground mb-6">
                Ta kontakt for en uforpliktende prat om hvordan SkoleCoin 
                kan passe for deres skole eller kommune.
              </p>
              <Button variant="gold" size="lg" className="text-lg px-8 py-6" asChild>
                <a className="flex items-center gap-2" href="mailto:kontakt@skolecoin.no">
                  <Mail className="w-5 h-5" />
                  kontakt@skolecoin.no
                </a>
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Vi svarer vanligvis innen 1-2 virkedager.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-4">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© 2025 SkoleCoin. Alle rettigheter reservert.</p>
        </div>
      </footer>
    </div>
    </>);

};

export default ForSchools;