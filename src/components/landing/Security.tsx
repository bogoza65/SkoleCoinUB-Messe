import { Shield, FileText, Eye, Lock } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Full audit logg',
    description: 'Alle transaksjoner og godkjenninger logges for sporbarhet.',
  },
  {
    icon: Eye,
    title: 'Transparent system',
    description: 'Elever ser sine egne transaksjoner og kan følge med på balansen.',
  },
  {
    icon: Lock,
    title: 'Lærer-godkjenning',
    description: 'Ingen innløsning skjer uten godkjenning fra lærer.',
  },
  {
    icon: Shield,
    title: 'Ikke ekte penger',
    description: 'SkoleCoin er et pedagogisk poengsystem, ikke en valuta.',
  },
];

export const Security = () => {
  return (
    <section id="sikkerhet" className="py-24 bg-primary text-primary-foreground">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Sikkerhet og rettferdighet
          </h2>
          <p className="text-primary-foreground/70">
            Vi tar ansvar for et trygt og transparent belønningssystem.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="p-6 border border-primary-foreground/20 bg-primary-foreground/5 hover:bg-primary-foreground/10 transition-colors"
            >
              <div className="w-12 h-12 bg-gold/20 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-gold" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-primary-foreground/70">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-primary-foreground/60 text-sm max-w-xl mx-auto">
            <strong>Viktig:</strong> SkoleCoin er ikke ekte penger. Det er et pedagogisk 
            verktøy for å motivere elever og fremme positive valg i skolehverdagen.
          </p>
        </div>
      </div>
    </section>
  );
};
