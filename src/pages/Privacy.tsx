import { Link } from 'react-router-dom';
import { SEOHead } from '@/components/SEOHead';
import { ArrowLeft } from 'lucide-react';

const Privacy = () => {
  return (
    <>
      <SEOHead
        title="Personvernerklæring"
        description="Les om hvordan SkoleCoin behandler personopplysninger og ivaretar elevenes personvern."
      />
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-12 max-w-3xl">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            Tilbake til forsiden
          </Link>

          <h1 className="text-3xl md:text-4xl font-bold mb-2">Personvernerklæring</h1>
          <p className="text-muted-foreground mb-10">Sist oppdatert: 15. februar 2026</p>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Hvem er vi?</h2>
              <p className="text-muted-foreground leading-relaxed">
                SkoleCoin er et digitalt pedagogisk belønningssystem utviklet for norske skoler. Vi er behandlingsansvarlig for personopplysningene som behandles i tjenesten. For spørsmål om personvern, kontakt oss på{' '}
                <a href="mailto:kontakt@skolecoin.no" className="text-primary hover:underline">kontakt@skolecoin.no</a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Hvilke opplysninger samler vi inn?</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Vi behandler følgende kategorier av personopplysninger:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li><strong>Kontoinformasjon:</strong> Navn, e-postadresse og brukernavn oppgitt ved registrering.</li>
                <li><strong>Skole- og klassedata:</strong> Skoletilhørighet, klasserom og rolle (elev, lærer, administrator).</li>
                <li><strong>Aktivitetsdata:</strong> Coin-transaksjoner, belønningsinnløsninger, oppgaveinnleveringer og chatmeldinger med Frida (AI-assistent).</li>
                <li><strong>Tekniske data:</strong> IP-adresse, nettlesertype og innloggingstidspunkt for sikkerhet og feilsøking.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Hvorfor behandler vi opplysningene?</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Vi behandler personopplysninger for å:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Levere og drifte SkoleCoin-tjenesten (avtale med skolen).</li>
                <li>Gi elever oversikt over coins, belønninger og lekser.</li>
                <li>La lærere tildele coins og godkjenne belønninger.</li>
                <li>Tilby AI-assistenten Frida for leksehjelp.</li>
                <li>Føre revisjonslogg for sporbarhet og rettferdighet.</li>
                <li>Forbedre og sikre tjenesten (berettiget interesse).</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Rettslig grunnlag</h2>
              <p className="text-muted-foreground leading-relaxed">
                Behandlingen av personopplysninger skjer med hjemmel i GDPR artikkel 6(1)(b) (oppfyllelse av avtale med skolen), 
                artikkel 6(1)(f) (berettiget interesse for sikkerhet og forbedring) og, der det er nødvendig, 
                artikkel 6(1)(a) (samtykke). For barn under 13 år kreves foresattes samtykke via skolen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Deling av opplysninger</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Vi deler ikke personopplysninger med tredjeparter for markedsføring. Opplysninger kan deles med:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li><strong>Skolens administrasjon:</strong> Lærere og administratorer ved samme skole ser relevante elevdata.</li>
                <li><strong>Tekniske underleverandører:</strong> Hosting- og databasetjenester som behandler data på våre vegne, med databehandleravtale.</li>
                <li><strong>AI-tjenester:</strong> Meldinger til Frida sendes til AI-modeller for å gi svar. Ingen personidentifiserende informasjon lagres hos AI-leverandøren.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Lagring og sletting</h2>
              <p className="text-muted-foreground leading-relaxed">
                Personopplysninger lagres så lenge brukerkontoen er aktiv og i inntil 12 måneder etter deaktivering 
                for å ivareta revisjonslogg. Skoler kan be om sletting av alle data knyttet til sin organisasjon. 
                Etter sletting anonymiseres revisjonsloggen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Dine rettigheter</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">Du har rett til å:</p>
              <ul className="list-disc pl-6 text-muted-foreground space-y-1">
                <li>Be om innsyn i dine personopplysninger.</li>
                <li>Kreve retting av uriktige opplysninger.</li>
                <li>Be om sletting av dine opplysninger.</li>
                <li>Trekke tilbake samtykke der behandlingen baseres på dette.</li>
                <li>Klage til Datatilsynet dersom du mener behandlingen er i strid med regelverket.</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-3">
                Henvendelser sendes til <a href="mailto:kontakt@skolecoin.no" className="text-primary hover:underline">kontakt@skolecoin.no</a>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Informasjonssikkerhet</h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi bruker kryptering, tilgangskontroll og radnivåsikkerhet (RLS) for å beskytte data. 
                Alle tilkoblinger er kryptert med TLS. SkoleCoin bruker ikke ekte penger – det er et 
                pedagogisk poengsystem uten økonomisk verdi.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Cookies</h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi bruker kun nødvendige cookies for innlogging og sesjonshåndtering. Vi bruker ikke 
                sporings- eller annonsecookies. Ingen tredjepartscookies benyttes.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Endringer</h2>
              <p className="text-muted-foreground leading-relaxed">
                Vi kan oppdatere denne personvernerklæringen. Ved vesentlige endringer vil skoler bli varslet 
                via e-post. Siste versjon er alltid tilgjengelig på denne siden.
              </p>
            </section>
          </div>
        </div>
      </div>
    </>
  );
};

export default Privacy;
