import { Users, GraduationCap, TrendingUp, Heart, Shield, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const studentBenefits = [
  {
    icon: TrendingUp,
    title: 'Motivasjon til læring',
    description: 'Konkret belønning for god innsats skaper mening og driv.',
  },
  {
    icon: Heart,
    title: 'Anerkjennelse',
    description: 'Bli sett og verdsatt for positiv adferd og hjelpsomhet.',
  },
  {
    icon: GraduationCap,
    title: 'Økonomisk forståelse',
    description: 'Lær å spare og prioritere på en trygg og pedagogisk måte.',
  },
];

const teacherBenefits = [
  {
    icon: Users,
    title: 'Klasseromsstyring',
    description: 'Effektivt verktøy for å fremme positiv adferd.',
  },
  {
    icon: Clock,
    title: 'Spar tid',
    description: 'Rask og enkel tildeling av belønninger digitalt.',
  },
  {
    icon: Shield,
    title: 'Full kontroll',
    description: 'Godkjenn alle innløsninger og se komplett historikk.',
  },
];

export const Benefits = () => {
  return (
    <section id="fordeler" className="py-24">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Fordeler for alle
          </h2>
          <p className="text-muted-foreground">
            SkoleCoin skaper en win-win situasjon for både elever og lærere.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Student benefits */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gold/10 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-gold" />
              </div>
              <h3 className="text-xl font-bold text-foreground">For elever</h3>
            </div>
            <div className="space-y-4">
              {studentBenefits.map((benefit, index) => (
                <Card key={index} variant="interactive">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="w-10 h-10 bg-gold/10 flex-shrink-0 flex items-center justify-center">
                      <benefit.icon className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">{benefit.title}</h4>
                      <p className="text-sm text-muted-foreground">{benefit.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Teacher benefits */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground">For lærere</h3>
            </div>
            <div className="space-y-4">
              {teacherBenefits.map((benefit, index) => (
                <Card key={index} variant="interactive">
                  <CardContent className="flex items-start gap-4 p-5">
                    <div className="w-10 h-10 bg-primary/10 flex-shrink-0 flex items-center justify-center">
                      <benefit.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground mb-1">{benefit.title}</h4>
                      <p className="text-sm text-muted-foreground">{benefit.description}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
