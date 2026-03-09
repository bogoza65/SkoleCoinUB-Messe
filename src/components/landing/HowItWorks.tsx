import { Award, Coins, Gift, CheckCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const steps = [
  {
    icon: Award,
    title: 'Lærer belønner innsats',
    description: 'Læreren gir SkoleCoin til elever som gjør noe bra - enten det er lekser, hjelpsomhet eller god oppførsel!',
  },
  {
    icon: Coins,
    title: 'Coins samles i lommeboken',
    description: 'Du ser alle dine coins i en egen lommebok. Der kan du følge med på hvor mange du har!',
  },
  {
    icon: Gift,
    title: 'Bytt inn mot belønninger',
    description: 'Elever kan bruke coins på belønninger som ekstra friminutt, leksefri eller premier.',
  },
  {
    icon: CheckCircle,
    title: 'Lærer godkjenner',
    description: 'Alle innløsninger går gjennom lærer for rettferdig og kontrollert belønning.',
  },
];

export const HowItWorks = () => {
  return (
    <section id="hvordan" className="py-24 bg-card border-y border-border">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Hvordan <span className="text-gold-gradient">SkoleCoin</span> funker
          </h2>
          <p className="text-muted-foreground">
            Et enkelt og motiverende system som fremmer positive valg i skolehverdagen.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <Card key={index} variant="elevated" className="relative group">
              <CardContent className="pt-8 pb-6">
                {/* Step number */}
                <div className="absolute -top-4 left-6 w-8 h-8 bg-gold-gradient flex items-center justify-center font-bold text-gold-foreground shadow-gold">
                  {index + 1}
                </div>
                
                {/* Icon */}
                <div className="w-12 h-12 bg-gold/10 flex items-center justify-center mb-4 group-hover:bg-gold/20 transition-colors">
                  <step.icon className="w-6 h-6 text-gold" />
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {step.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
