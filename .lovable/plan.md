

## Oppdater SEO til skolecoin.no

Jeg vil oppdatere alle SEO-referanser fra `skolecoin.lovable.app` til `skolecoin.no` slik at Google indekserer riktig domene.

### Hva skal endres

**1. SEOHead-komponenten** (`src/components/SEOHead.tsx`)
- Endre `BASE_URL` fra `https://skolecoin.lovable.app` til `https://skolecoin.no`

**2. Sitemap** (`public/sitemap.xml`)
- Oppdatere alle URL-er fra `skolecoin.lovable.app` til `skolecoin.no`
- Oppdatere `lastmod` dato til dagens dato

**3. Robots.txt** (`public/robots.txt`)
- Oppdatere sitemap-referansen til `https://skolecoin.no/sitemap.xml`

**4. index.html**
- Legge til `og:url` meta tag med `https://skolecoin.no`

### Etter endringene

Du må registrere `skolecoin.no` i Google Search Console:
1. Gå til [Google Search Console](https://search.google.com/search-console)
2. Klikk "Legg til eiendom" og velg "Domene"
3. Skriv inn `skolecoin.no`
4. Verifiser eierskapet via DNS-oppføring
5. Send inn sitemap: `https://skolecoin.no/sitemap.xml`

### Tekniske detaljer

| Fil | Endring |
|-----|---------|
| `src/components/SEOHead.tsx` | `BASE_URL = 'https://skolecoin.no'` |
| `public/sitemap.xml` | Alle 5 URLer oppdateres til `.no` |
| `public/robots.txt` | Sitemap-linje oppdateres |
| `index.html` | Ny `og:url` meta tag |

