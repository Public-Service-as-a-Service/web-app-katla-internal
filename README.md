# KatlaPortal

Interna formulär för medarbetare i Sundsvalls kommun. Formulären kan komma från vilken förvaltning eller avdelning som helst. De första är Lön och pensions, till exempel anmälan om sjukfrånvaro.

Formulären är data, inte kod. Varje formulär är ett JSON Schema och ett UI-schema, och appen ritar formuläret från dem. Ett nytt formulär behöver alltså inget nytt i koden. Hur schemana skrivs står i [riktlinjen för formulärscheman](./docs/riktlinje-formularscheman.md).

Repot har tre delar:

- **`frontend/`**: Next.js (App Router), där användarna fyller i formulären
- **`backend/`**: Express, som sköter inloggningen och hämtar formulären från kommunens API:er
- **`admin/`**: administrationsgränssnitt, se [Dokumentation om Admin](./admin/README.md)

## APIer som används

Applikationsanvändaren i WSO2 måste prenumerera på dessa API:er. De står i [api-config.ts](./backend/src/config/api-config.ts).

| API             | Version | Används till                          |
| --------------- | ------- | ------------------------------------- |
| jsonschema      | 1.0     | Formulärens JSON Schema och UI-schema |
| simulatorserver | 2.0     | Kvar från startmallen                 |

<!-- TODO(backend): Kontrollera listan. Lägg till api-service-forms och anställnings-API:t när de används, och ta bort simulatorserver om den inte behövs. -->

## Kom igång

### Krav

- Node 24 (samma version som CI, se `.nvmrc`)
- Yarn 1

### 1. Klona och installera

```
git clone https://github.com/Public-Service-as-a-Service/web-app-katla-internal.git
cd web-app-katla-internal
yarn install
cd backend && yarn install && cd ..
cd frontend && yarn install && cd ..
cd admin && yarn install && cd ..
```

`yarn install` i roten sätter upp git-hooks (husky, commitlint och lint-staged).

### 2. Skapa .env-filer

```
cd frontend
cp .env-example .env
cd ../backend
cp .env.example.local .env.development.local
cp .env.example.local .env.test.local
```

Exempelvärdena i `frontend/.env` fungerar för utveckling. Backendens värden beskrivs under [Backend](#backend).

### 3. Välj hur du vill köra appen

Det finns två sätt, beroende på om du har tillgång till backendens API:er och inloggningen.

**Med mockar, utan backend och inloggning.** Snabbast, och fungerar hemifrån utan VPN. Sätt i `frontend/.env`:

```
NEXT_PUBLIC_USE_MOCKS=true
NEXT_PUBLIC_PROTECTED_ROUTES=
```

Starta bara frontend:

```
cd frontend
yarn dev
```

Gå till http://localhost:3000/formular. Du ser listan med formulären i mockarna.

**Med backend och inloggning.** Kräver att backendens `.env.development.local` är ifylld och att du når Fake IdP (se [Inloggning med Fake IdP](#inloggning-med-fake-idp)). Behåll `NEXT_PUBLIC_PROTECTED_ROUTES=/formular` i `frontend/.env` och starta båda i varsin terminal:

```
cd backend
yarn dev
```

```
cd frontend
yarn dev
```

Backend kör på http://localhost:3001 och frontend på http://localhost:3000. Mockarna kan vara på även här: då kommer inloggningen från backend men formulären från `src/mocks/`.

## Frontend

### Miljövariabler

| Variabel                       | Vad den gör                                                                                                                                 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_USE_MOCKS`        | `true` läser formulären från `frontend/src/mocks/` i stället för backend. Bara för utveckling.                                              |
| `NEXT_PUBLIC_PROTECTED_ROUTES` | Kommaseparerade sökvägar som kräver inloggning, till exempel `/formular`. Tom betyder att ingen sida kräver inloggning. Aldrig tom i drift. |
| `NEXT_PUBLIC_START_PAGE_URL`   | Vart "Min startsida" leder: sidhuvudet, brödsmulan, Avbryt och felsidorna. I dag `/formular`, tills kommunens Min startsida finns.          |
| `NEXT_PUBLIC_API_URL`          | Backendens adress, som webbläsaren anropar.                                                                                                 |
| `INTERNAL_API_URL`             | Backendens adress från servern, för hälsokontrollen. I Compose `http://backend:3000/api`.                                                   |

Proxyn (`src/proxy.ts`), som kräver inloggning, läser inte `.env` direkt utan den genererade filen `middleware-envs.js`. Den skapas av `yarn dev` och `yarn build`. **Starta om `yarn dev` efter varje ändring i `.env`**, annars gäller de gamla värdena.

### Mockdata

Med `NEXT_PUBLIC_USE_MOCKS=true` kommer formulären från `frontend/src/mocks/`:

- `mock-form-schemas.ts`: alla mockformulär. Nyckeln är formulärets id i adressen, till exempel `/formular/lia-test-sick-leave`.
- `schemas/`: JSON Schema och UI-schema för varje mockformulär.
- `schemas/test/`: scheman av olika slag som testerna kör genom formulärmotorn (`schema-form.any-schema.test.tsx`), bland annat tre från katla-external och några specialfall.

Så lägger du till ett mockformulär:

1. Lägg `<namn>.schema.json` och `<namn>.ui-schema.json` i `src/mocks/schemas/`.
2. Importera dem i `mock-form-schemas.ts` och lägg till en post med `schemaId`, `name`, `version`, `schema` och `uiSchema`.
3. Starta om `yarn dev` och gå till `/formular/<namn>`.

Skapa JSON-filerna i VS Code. PowerShells `Set-Content -Encoding UTF8` sparar dem med BOM, och då går de inte att läsa (se [Vanliga fel](#vanliga-fel)).

### Formulärmotorn

Formulären ritas av `src/components/json/` med [react-jsonschema-form](https://rjsf-team.github.io/react-jsonschema-form/) och kommunens komponenter i sk-web-gui. Valideringen följer JSON Schema 2020-12. Motorn läser också appens egna nycklar i schemat, till exempel stopp (`x-stops`), infotexter (`x-notices`) och bilagor (`x-attachments`). Vad som går att skriva i ett schema, och hur, står i [riktlinjen för formulärscheman](./docs/riktlinje-formularscheman.md).

### Startsidan

Efter inloggningen kommer användaren till `NEXT_PUBLIC_START_PAGE_URL`. Där ligger i dag en tillfällig lista med alla formulär (`/formular`). När kommunens Min startsida finns räcker det att ändra variabeln, och listan tas bort.

### Ljust och mörkt läge

Appen följer datorns inställning. Färgerna kommer från sk-web-gui:s tema, så använd temats klasser (till exempel `bg-background-content` och `text-dark-primary`) och inga egna färger.

### Språkstöd

Texterna ligger i `frontend/locales/<språk>/<namespace>.json`, till exempel `locales/sv/forms.json`, och används med `useTranslation` från react-i18next. Bara svenska finns i dag.

Så lägger du till ett språk:

1. Lägg till språket i `locales` i `frontend/src/app/i18nConfig.ts`.
2. Skapa `frontend/locales/<språk>/` med samma filer som `locales/sv/`.

Formulärens texter kommer från schemana och översätts inte här. Se riktlinjen.

Som hjälp i VS Code rekommenderas [i18n Ally](https://marketplace.visualstudio.com/items?itemName=Lokalise.i18n-ally).

## Backend

### Miljövariabler

Redigera `backend/.env.development.local`. URL:er, nycklar och certifikat behöver fyllas i rätt.

- `CLIENT_KEY` och `CLIENT_SECRET`: krävs för att API:erna ska fungera. Du behöver en applikation i WSO2-portalen som prenumererar på API:erna ovan.
- `MUNICIPALITY_ID`: kommunens nummer, `2281` för Sundsvall. Krävs vid start och skickas med anropen till JsonSchema-API:t.
- `SAML_ENTRY_SSO`: inloggningstjänstens adress. Lokalt är det Fake IdP.
- `SAML_IDP_PUBLIC_CERT`: ska stämma med inloggningstjänstens certifikat.
- `SAML_PRIVATE_KEY` och `SAML_PUBLIC_KEY`: behöver bara fyllas i rätt mot en riktig inloggningstjänst.

### Inloggning med Fake IdP

Lokalt loggar man in via Fake IdP i stället för kommunens riktiga inloggning. Fake IdP nås bara inifrån kommunens nät eller via VPN. Hemifrån utan VPN, använd mockarna och en tom `NEXT_PUBLIC_PROTECTED_ROUTES`.

<!-- TODO(backend): Fyll i Fake IdP:s adress för SAML_ENTRY_SSO, var man får certifikatet och nycklarna, och hur man loggar in som en testanvändare. -->

### Synka datamodeller

Typerna går hela vägen från kommunens API:er till frontend, och de genererade filerna ska aldrig ändras för hand. Se [AGENTS.md](./AGENTS.md).

- **Backend:** kör `yarn generate:contracts` i `backend/` för att hämta de senaste datamodellerna för API:erna i `api-config.ts`.
- **Frontend:** starta backend (`yarn dev`) och kör sedan `yarn generate:contracts` i `frontend/` för att hämta backendens modeller.

<!-- TODO(backend): Kontrollera att generate:contracts fungerar i båda paketen. -->

### Routes och autentisering

Alla routes i backenden kräver autentisering som standard — en inloggad session måste finnas, annars svarar servern 401. Det är inte möjligt att råka glömma bort skyddet på en ny endpoint.

**Lägga till en ny skyddad route** — dekorera handler med `@UseBefore(authMiddleware)`:

```ts
import authMiddleware from '@middlewares/auth.middleware';
import { UseBefore } from 'routing-controllers';

@Get('/me')
@UseBefore(authMiddleware)
getUser() { ... }
```

Själva 401-svaret kommer inte från dekoratorn. Det kommer från en middleware som mountas framför hela `BASE_URL_PREFIX` innan controllers registreras (`createDefaultAuthGuard` i `backend/src/middlewares/default-auth.middleware.ts`) — den nekar allt som inte är märkt `@Public()`, så en ny route är skyddad så fort den finns. Dekoratorn behövs ändå: den deklarerar avsikten i koden. En route utan vare sig `@UseBefore(authMiddleware)` eller `@Public()` failar `default-auth.metadata.test.ts`, så skyddet kan varken glömmas bort eller tas bort tyst.

**Lägga till en publik route** — dekorera handler med `@Public('motivering')`:

```ts
import { Public } from '@/middlewares/public.decorator';

@Get('/health/up')
@Public('Liveness probe - pollas av infrastrukturen utan session')
async up() { ... }
```

Motiveringstexten loggas vid uppstart och fångas i ett snapshot-test, så varje förändring framgår i kodgranskning.

**Lägga till en ny controller** — lägg till klassen i `src/controllers.ts`. Controllern täcks då automatiskt av autentiseringsskyddet och av auth-testerna.

**Tester** — tre testsviter bevakar skyddet:

| Fil                                       | Vad den testar                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| `src/tests/default-auth.metadata.test.ts` | Källkodsnivå: varje route har antingen `@UseBefore(authMiddleware)` eller `@Public()` |
| `src/tests/default-auth.runtime.test.ts`  | Runtime: varje oskyddad route svarar 401 utan session                                 |
| `src/tests/default-auth.swagger.test.ts`  | Swagger UI är nåbar utan session                                                      |

## Arbetssätt

- Branchnamn, kommentarer i koden och commitmeddelanden skrivs på engelska.
- Varje PR utgår från `develop` och fyller i PR-mallen.
- `yarn verify` körs före varje push, och måste gå igenom.
- Mer om konventionerna och kvalitetskraven finns i [AGENTS.md](./AGENTS.md).

### Kvalitetsgrindar och tester

Repot har strikta, type-aware kvalitetsgrindar. Kör hela sviten från roten med `yarn verify`
(fan-out till `backend`, `frontend` och `admin`) eller per paket:

| Kommando            | Vad det gör                                                                 |
| ------------------- | --------------------------------------------------------------------------- |
| `yarn lint:strict`  | ESLint flat config, `strictTypeChecked`, `any` förbjudet, 0 varningar       |
| `yarn format:check` | Prettier (LF via `.gitattributes` + `.editorconfig`)                        |
| `yarn type-check`   | `tsc --noEmit`, `strict` + `noUncheckedIndexedAccess`                       |
| `yarn knip`         | Blockerar på död kod / oanvända exports / oanvända dependencies             |
| `yarn test`         | Vitest (backend: node/SWC, frontend & admin: jsdom + React Testing Library) |
| `yarn build`        | Backend build + Next-build för frontend och admin med test-env              |
| `yarn test:e2e`     | Playwright (frontend + admin)                                               |
| `yarn verify`       | Lint, format, type-check, Knip, unit tests och build för alla paket         |

Git-hooks (husky): **pre-commit** (console.log- + PII-scan + lint-staged), **commit-msg**
(Conventional Commits), **pre-push** (`yarn verify` för alla paket).
Använd inte `--no-verify` för att kringgå dem — åtgärda grundorsaken. Se [AGENTS.md](./AGENTS.md).

## Vanliga fel

**`yarn type-check` klagar på `.next/types/...` efter att en sida har flyttats eller döpts om.** Next har kvar typer för den gamla platsen. Ta bort `frontend/.next` och kör igen.

**"Unable to make a module from invalid JSON".** JSON-filen har fått en BOM i början. Spara den som UTF-8 utan BOM, till exempel i VS Code via "UTF-8 with BOM" längst ner till höger, "Save with Encoding" och "UTF-8".

**PowerShell hittar inte en sökväg med `[locale]` eller `[formId]`.** Hakparenteserna läses som ett mönster. Använd `-LiteralPath`, till exempel `Remove-Item -LiteralPath "src/app/[locale]/exempel"`, och `":(literal)sökväg"` i git.

**"Tjänsten går inte att nå just nu" på inloggningssidan, eller "fetch failed".** Frontend får inget svar från backend. Starta backend, eller kontrollera att ingen gammal process upptar port 3001: `netstat -ano | findstr :3001` på Windows.

**Inloggningen går inte igenom.** Kontrollera SAML-inställningarna i backend och att du når Fake IdP. Utan VPN går det inte hemifrån.

**En ändring i `frontend/.env` gör ingen skillnad.** Starta om `yarn dev`. Proxyn läser den genererade `middleware-envs.js`, som bara skapas vid start.
