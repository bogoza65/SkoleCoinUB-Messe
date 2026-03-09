import { Link } from 'react-router-dom';
import { SEOHead } from '@/components/SEOHead';
import { ArrowLeft } from 'lucide-react';

const Terms = () => {
  return (
    <>
      <SEOHead
        title="Vilkår for bruk"
        description="Les vilkårene for bruk av SkoleCoin – det digitale belønningssystemet for norske skoler."
      />
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-12 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Tilbake til forsiden
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold mb-2">Vilkår for bruk</h1>
          <p className="text-muted-foreground mb-10">Sist oppdatert: 15. februar 2026</p>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Om tjenesten</h2>
              <p className="text-muted-foreground leading-relaxed">
                SkoleCoin er et digitalt pedagogisk belønningssystem for skoler. Tjenesten lar lærere tildele 
                virtuelle coins til elever for god innsats, og elever kan løse inn coins for belønninger 
                godkjent av skolen. SkoleCoin er <strong>ikke</strong> en valuta og har ingen økonomisk verdi.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Brukerkonto</h2>
              <p className="text-muted-foreground leading-relaxed">
                Tilgang til SkoleCoin krever en brukerkonto opprettet av skolens administrator. 
                Brukere er ansvarlige for å holde sine innloggingsopplysninger konfidensielle. 
                Kontoer tilhører skolen og kan deaktiveres av administrator.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Akseptabel bruk</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Ved bruk av SkoleCoin forplikter du deg til å:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Bruke tjenesten i samsvar med skolens retningslinjer.</li>
                <li>Ikke forsøke å manipulere coin-saldoer eller transaksjoner.</li>
                <li>Behandle andre brukere med respekt, inkludert i chat med Frida.</li>
                <li>Ikke dele innloggingsopplysninger med andre.</li>
                <li>Ikke forsøke å få uautorisert tilgang til andres data.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Coins og belønninger</h2>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Coins tildeles av lærere etter skolens kriterier og kan ikke kjøpes.</li>
                <li>Belønninger krever godkjenning fra lærer før de kan brukes.</li>
                <li>Skolen bestemmer hvilke belønninger som er tilgjengelige og deres kostnad.</li>
                <li>SkoleCoin forbeholder seg retten til å tilbakestille coins ved misbruk.</li>
                <li>Coins har ingen verdi utenfor SkoleCoin og kan ikke overføres mellom skoler.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. AI-assistenten Frida</h2>
              <p className="text-muted-foreground leading-relaxed">
                Frida er en AI-assistent som gir leksehjelp. Svarene er generert av kunstig intelligens 
                og kan inneholde feil. Frida erstatter ikke læreren, og elever oppfordres til å verifisere 
                informasjonen. Samtaler med Frida kan logges for kvalitetssikring.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Skolens ansvar</h2>
              <p className="text-muted-foreground leading-relaxed">
                Skolen er ansvarlig for å administrere brukere, klasser og belønninger. Skolen 
                skal sikre at bruken av SkoleCoin er i tråd med skolens pedagogiske mål og 
                gjeldende regelverk for personvern i skolen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Tilgjengelighet</h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi tilstreber høy oppetid, men kan ikke garantere uavbrutt tilgang. Planlagt vedlikehold 
                varsles på forhånd. SkoleCoin er ikke ansvarlig for tap som skyldes nedetid.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Immaterielle rettigheter</h2>
              <p className="text-muted-foreground leading-relaxed">
                Alt innhold, design og kode i SkoleCoin er beskyttet av opphavsrett. Skoler får en 
                ikke-eksklusiv bruksrett til tjenesten i avtaleperioden. Innhold generert av brukere 
                (f.eks. belønningsnavn) tilhører skolen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Oppsigelse</h2>
              <p className="text-muted-foreground leading-relaxed">
                Skolen kan si opp tjenesten når som helst. Ved oppsigelse deaktiveres alle kontoer 
                og data slettes i henhold til vår personvernerklæring. Individuelle brukere kan 
                deaktiveres av skolens administrator.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Endringer i vilkårene</h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi kan oppdatere disse vilkårene. Vesentlige endringer varsles til skolene via e-post. 
                Fortsatt bruk etter varsling anses som aksept av oppdaterte vilkår.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Kontakt</h2>
              <p className="text-muted-foreground leading-relaxed">
                Spørsmål om vilkårene kan rettes til{' '}
                <a href="mailto:kontakt@skolecoin.no" className="text-primary hover:underline">kontakt@skolecoin.no</a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">12. Lovvalg</h2>
              <p className="text-muted-foreground leading-relaxed">
                Disse vilkårene er underlagt norsk rett. Eventuelle tvister skal søkes løst i minnelighet 
                før de bringes inn for norske domstoler med Oslo tingrett som verneting.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default Terms;
