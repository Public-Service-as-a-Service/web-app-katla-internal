# Kartläggning: katlor, Draken och JsonSchema

Det vi tagit reda på själva, 2026-11-27 till 2026-11-30. Källor: de publika repona på GitHub (Draken, katlorna och web-app-starter), testmiljön för AOT-katlan och JsonSchema-API:t i WSO2 devportal (test). De publika repona kan ligga efter de interna.

## Vår inriktning

Appen är en butik med formulär: den anställda väljer ett formulär och fyller i det. Från AOT-katlan tar vi bara formulärdelen, alltså hur ett schema blir ett formulär. Resten av AOT-katlan är byggt för företag som söker tillstånd och gäller inte oss.

## Befintliga katlor

| Repo                                                                                 | Vad                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [web-app-katla-external](https://github.com/Sundsvallskommun/web-app-katla-external) | AOT, extern. SupportManagement och JsonSchema.                                                                                                                                                                             |
| [web-app-katla-sm](https://github.com/Sundsvallskommun/web-app-katla-sm)             | Intern, för avvikelser. Inloggning för anställda, sökning av anställda, schemaformulär. Har en [användarguide med skärmbilder](https://github.com/Sundsvallskommun/web-app-katla-sm/tree/main/frontend/public/user-guide). |
| [web-app-katla-aid](https://github.com/Sundsvallskommun/web-app-katla-aid)           | Extern ärendeinlämning, systerapp till katla-sm.                                                                                                                                                                           |
| [web-app-katla](https://github.com/Sundsvallskommun/web-app-katla)                   | Färdtjänst, på CaseData.                                                                                                                                                                                                   |

## AOT-katlan för användaren

Testmiljö: https://sjalvservice-test.sundsvall.se/alkoholtillstand. Inloggningen går via en testinloggning (Fake IdP) där man väljer en testidentitet (**karin.andersson**).

- **Översikt** (`/alkoholtillstand/oversikt`): öppna och avslutade ärenden med status, ärendenummer, ärendetyp och datum, sök, och knappen "Nytt ärende".
- **Nytt ärende** är en lång sida:
  - Grundinformation, samma för alla: kommun, kategori (Alkohol eller Tobak), ärendetyp (sökbar och grupperad), och vilket företag man representerar.
  - Ärendeuppgifter: fälten kommer från ärendetypens schema och visas först när ärendetypen är vald. För "Stadigvarande servering" bland annat firmatecknare, verksamhetens inriktning, drycker, finansiering, serveringsställe, sittplatser.
  - Villkorsstyrda fält: svarar man "Nej" på firmatecknare ska en fullmakt bifogas.
  - Bilagor: vilka som krävs beror på ärendetypen.

## JsonSchema-API:t

WSO2 devportal (test), JsonSchema 1.0. Bas-URL i test: `https://api-i-test.sundsvall.se/jsonschema/1.0`.

| Vad        | Endpoints                                                                                                                                                                                                |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scheman    | `GET /{municipalityId}/schemas`, `POST /{municipalityId}/schemas`, `GET /{municipalityId}/schemas/{id}`, `GET /{municipalityId}/schemas/{name}/versions/latest`, `DELETE /{municipalityId}/schemas/{id}` |
| UI-scheman | `GET`, `PUT` och `DELETE` på `/{municipalityId}/schemas/{id}/ui-schema`                                                                                                                                  |
| Validering | `POST /{municipalityId}/schemas/{id}/validation`                                                                                                                                                         |

- Ett nytt schema skickas som `{ "name", "version", "value", "description" }`, där `value` är själva JSON Schemat. Id:t blir `2281_namn_version`.
- Ett schema kan inte ändras, bara ersättas med en ny version. UI-schemat kan ersättas med `PUT`.

### JSON-schema och UI-schema

- **JSON-schemat** beskriver datan: vilka fält som finns, deras typer, vilka som är obligatoriska, tillåtna värden och regler mellan fält. Det är en öppen standard ([json-schema.org](https://json-schema.org)), och valideringen använder bara den.
- **UI-schemat** beskriver hur formuläret ser ut: vilken komponent ett fält får (lista eller radioknappar), ordning, sektioner, hjälptexter och dolda fält. Det är RJSF:s konvention, inte en standard, och Draken har egna tillägg som `ui:sections` och `ui:rows`.
- Utan UI-schema fungerar formuläret ändå, med standardkomponenter och fälten i JSON-schemats ordning.

Ett litet exempel som följer [riktlinjen](riktlinje-formularscheman.md), där också reglerna, versionerna och ett större exempel finns:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["compensationType", "date"],
  "properties": {
    "compensationType": {
      "title": "Typ",
      "type": "string",
      "oneOf": [
        { "const": "OVERTIME", "title": "Övertid" },
        { "const": "UNSOCIAL_HOURS", "title": "OB" },
        { "const": "ON_CALL", "title": "Jour" }
      ]
    },
    "date": { "title": "Datum", "type": "string", "format": "date" },
    "comment": { "title": "Kommentar", "type": "string" }
  }
}
```

```json
{
  "ui:order": ["compensationType", "date", "comment"],
  "compensationType": { "ui:widget": "RadiobuttonWidget" },
  "date": { "ui:widget": "DateWidget" },
  "comment": { "ui:widget": "TextWidget", "ui:description": "Frivilligt" }
}
```

## Scheman som finns idag

150 scheman under 40 namn, hämtade 2026-11-30. Hela listan: [kartlaggning/jsonschema-test-2026-11-30.md](kartlaggning/jsonschema-test-2026-11-30.md).

| Grupp             | Exempel                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| AOT               | ansökningar och anmälningar (`aot_alcohol_serving_permit_application_*`, `aot_tobacco_*`), beslut, tillsyn och protokoll |
| Avvikelse         | `avvikelse-plats-handelse`                                                                                               |
| Lex Sarah och HSL | `utredning-sol-lss`, `utredning-hsl`, `beslut-hsl`, `bedomning-sol-lss`                                                  |
| Färdtjänst        | `paratransitpermitlocal`, `paratransitpermitnational`, `fterrandassets`                                                  |
| Övrigt            | `measure-follow-up`, `andreas-test`                                                                                      |

Det här betyder för oss:

1. Det finns inga LoP-scheman än.
2. Namngivningen är inte enhetlig. LoP:s scheman bör följa AOT:s regel (namespace plus etikettvägen, se nedan), så att Draken hittar dem.
3. Det blir många versioner snabbt, till exempel sex versioner av ett AOT-formulär på en månad. Butiken ska alltid visa senaste versionen, och adminpanelen behöver visa versionshistorik.
4. Alla scheman är inte formulär för anställda. Där finns också beslut, protokoll och tillgångar. Butiken behöver ett sätt att välja ut sina formulär.

## Hur ett formulär hamnar i Draken

LoP:s Drake bygger på SupportManagement. Kontraktet finns i [support-errand-schema-service.ts](https://github.com/Sundsvallskommun/web-app-draken-public/blob/develop/frontend/src/supportmanagement/services/support-errand-schema-service.ts):

- Formuläret är ett JSON Schema med ett UI-schema i JsonSchema-API:t, ett per ärendetyp.
- Schemats namn är namespace plus hela etikettvägen (kategori, typ och undertyp om den finns, minst två nivåer), ihopsatt med `_` och med gemener. Koden är `[namespace, ...path].join('_').toLowerCase()`, där `path` är etiketternas `resourceName`.
  - Delarna kan själva innehålla `_`. Etikettträdet är `CATEGORY → TYPE → SUBTYPE`, så `aot_alcohol_serving_permit_application_permanent_serving` är `aot` / `alcohol` / `serving_permit_application` / `permanent_serving`. Bekräftat i AOT-katlans [aot-branch-label-mapping.md](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/docs/aot-branch-label-mapping.md).
  - Namnet går bara åt ett håll: Draken och katlan bygger det från ärendets namespace och etiketter och slår upp schemat med `versions/latest`. Ingen delar upp ett namn igen, så det behövs ingen uppslagstabell.
  - Risk 1, krockar: olika vägar kan ge samma namn. Kategori `A_B` med typ `C` och kategori `A` med typ `B_C` blir båda `a_b_c`. Osannolikt, men inget hindrar det.
  - Risk 2, adminpanelen kan inte läsa ut delarna ur namnet. Den måste utgå från LoP:s etiketter i SupportManagement (metadata-API:t) och bygga namnet på samma sätt som Draken.
- LoP har `NEXT_PUBLIC_USE_ERRAND_TYPE_JSON_PARAMETERS=false` idag. Bara AOT har den påslagen. Så länge den är av visar LoP:s Drake inte våra formulär för handläggaren. Om det räcker att slå på den ska bekräftas med Henrik.
- Dagens LoP-ärenden kommer via Open E som platta `parameters`. Enligt Ola ska vi inte kopiera den strukturen.
- Åtkomst: vi sätter själva upp en WSO2-applikation, prenumererar på SupportManagement och JsonSchema, och använder dess client key och secret.

## Flödet, från formulär till ärende

JsonSchema lagrar formulären och SupportManagement lagrar svaren. Allt som är specifikt för ett formulär finns i dess scheman, så adminpanelen kan publicera ett nytt formulär utan att appens kod ändras. Så fungerar AOT-katlan redan.

1. Appen bygger schemanamnet från LoP:s namespace och ärendetypens etiketter. Sedan hämtar den JSON-schemat och UI-schemat från JsonSchema med `versions/latest`.
2. RJSF ritar upp formuläret från de två schemana.
3. Medan användaren fyller i visar och döljer appen fält utifrån schemats `if`/`then`-regler. Svaren i fält som döljs tas bort direkt, så att ärendet bara innehåller svar som användaren kunde se. Logiken är samma som i Draken, så handläggaren ser samma fält.
4. När användaren klickar på skicka kontrollerar appen i webbläsaren:
   - formulärsvaren, med AJV mot JSON-schemat
   - stoppen som schemat deklarerar under `x-stops`
   - bilagorna som schemat deklarerar under `x-attachments`, obligatoriska när deras `requiredWhen` stämmer med svaren
   - plattformens regler, som är samma för alla formulär, till exempel att ärendetyp och anställd finns
5. Om något inte stämmer skickas ingenting. Varje fält visar sitt fel, ett meddelande säger vad som saknas och fokus flyttas till det första felet.
6. Om allt stämmer skapar appen ärendet i SupportManagement, i LoP:s namespace och med ärendetypens etiketter. Svaren hamnar i `jsonParameters` som `{key: schemanamn, value: svaren, schemaId}`, plus en orörd kopia med `_original` på slutet av nyckeln. Bilagorna laddas upp till ärendet.
7. SupportManagement kontrollerar `value` mot `schemaId` igen och svarar 400 om det inte stämmer.
8. Draken läser ärendet, hämtar samma scheman via `schemaId` och ritar upp svaren för handläggaren med RJSF. Varje ärende är knutet till den version det sparades med, så gamla ärenden visas rätt även när det kommit nya versioner.

### Var varje regel finns

| Regel                                    | Deklareras i                          | Kontrolleras av                              | Fel per fält                                      |
| ---------------------------------------- | ------------------------------------- | -------------------------------------------- | ------------------------------------------------- |
| Fält, typer, obligatoriska fält, villkor | JSON-schemat                          | AJV i webbläsaren, sedan SupportManagement   | Webbläsaren: ja. SupportManagement: nej, bara 400 |
| Vilka fält som visas                     | JSON-schemat, `allOf` med `if`/`then` | Generisk kod i appen, samma logik som Draken | Gäller inte                                       |
| Stopp                                    | JSON-schemat, `x-stops`               | Generisk kod i appen, bara där               | Ja                                                |
| Bilagor                                  | JSON-schemat, `x-attachments`         | Generisk kod i appen                         | Ja                                                |
| Layout, komponenter, sektioner           | UI-schemat                            | RJSF                                         | Gäller inte                                       |
| Ärendetyp, anställd                      | Appens kod, samma för alla formulär   | Appen                                        | Ja                                                |

AOT-katlan använder inte JsonSchemas `POST /schemas/{id}/validation`.

### Vad det betyder för oss

- **Ingen kod per formulär.** Appen läser villkor, `x-stops` och `x-attachments` ur det schema den laddar, som AOT-katlan gör i [schema-conditions.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/components/json/utils/schema-conditions.ts), [schema-stops.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/utils/schema-stops.ts) och [errand-attachments.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/utils/errand-attachments.ts). Ett nytt formulär från adminpanelen behöver bara sina scheman och sina etiketter i SupportManagement.
- **Ta `schema-conditions.ts` som den är.** Den är fristående, har inget AOT-specifikt och måste ge samma resultat som Draken.
- **Kontrollera före varje inskick**, med AJV via RJSF:s `@rjsf/validator-ajv8`, dialekten 2020-12 och `allErrors` påslaget, som i [form-schema-validator.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/components/json/schema/form-schema-validator.ts) och [errand-preconditions.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/utils/errand-preconditions.ts). SupportManagements 400 är bara en sista spärr och säger inte vilket fält som är fel.
- **Adminpanelen kontrollerar det appen inte kan.** JsonSchema validerar varken `x-stops` eller `x-attachments`, och ett villkor som pekar på ett fält som inte finns ger inget fel. Ett stavfel blir en regel som aldrig gäller, så adminpanelen kontrollerar det innan den publicerar, enligt listan i [riktlinjen](riktlinje-formularscheman.md).

## Hur formulären får kommunens utseende

RJSF behöver inget eget tema. Det sköter logiken: läser schemat, håller svaren, validerar och väljer vilken fälttyp som ska ritas. Utseendet kommer från de komponenter man ger det. AOT-katlan ger det komponenter från kommunens designsystem, `@sk-web-gui/react`, i [schema-form.component.tsx](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/components/json/schema/schema-form.component.tsx):

- **Widgets** är själva inmatningsfälten. Varje widget bygger på en komponent från sk-web-gui.
- **Templates** är ramen runt fälten. `FieldTemplate` ger etikett, hjälptext och felmeddelande med `FormControl`, `FormLabel` och `FormErrorMessage`. `ObjectFieldTemplate` bygger sektionerna från `ui:sections` med `Disclosure` och döljer fält utifrån villkoren. Det finns också templates för listor och skicka-knappen.
- Inget färdigt RJSF-tema (MUI, Chakra och liknande) används.

| Widget                                  | Komponent i sk-web-gui            |
| --------------------------------------- | --------------------------------- |
| `TextWidget`                            | `Input`                           |
| `SelectWidget`                          | `Select`                          |
| `RadiobuttonWidget`                     | `RadioButton`                     |
| `CheckboxWidget`, `CheckboxGroupWidget` | `Checkbox`                        |
| `ComboboxWidget`                        | `Combobox`                        |
| `DateWidget`, `TimeWidget`              | `DatePicker` och `Input`          |
| `TexteditorWidget`, `TextareaWidget`    | `@sk-web-gui/text-editor` (Quill) |

Färger, typsnitt och avstånd kommer från sk-web-gui. Formulären följer därför temat som resten av appen, och ändras designsystemet så ändras formulären med.

Två saker att känna till:

- **Gemena namn måste också mappas.** RJSF väljer vissa widgets själv utifrån schemat: `format: "date"` ger `date`, `boolean` ger `checkbox` och `enum` ger `select`. AOT-katlan mappar de namnen (`date`, `select`, `radio` med flera) till sina egna widgets i [widgets/index.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/frontend/src/components/json/widgets/index.ts). Saknas en mappning blir fältet en rå HTML-kontroll utanför designsystemet, utan varning.
- **Registret är en kopia av Draken.** Enligt kommentaren i `widgets/index.ts` måste det vara identiskt med Drakens, eftersom båda ritar samma UI-scheman. Draken och AOT-katlan har var sin kopia av `json`-mappen, och vi har inte hittat något delat paket.

För oss betyder det att vi kopierar AOT-katlans `components/json` (widgets, templates, `schema-conditions.ts` och validatorn) och får formulär i kommunens utseende direkt. Det blir då en tredje kopia av samma kod. Om ett delat paket är på gång är en fråga till Henrik.

## Att starta appen: web-app-starter

[web-app-starter](https://github.com/Sundsvallskommun/web-app-starter) är kommunens publika startmall för webbappar med Next.js och en Express-backend. AOT-katlan är byggd från den (dess `package.json` heter fortfarande `@sk-web-gui/web-app-starter`).

Det här ingår:

- Mapparna `frontend`, `backend` och `admin`, med Node 24, Yarn, husky, commitlint och CI.
- sk-web-gui och temat.
- Inloggning med SAML. Alla routes i backenden kräver inloggning som standard.
- `yarn generate:contracts`, som hämtar datamodellerna för de API:er som står i `backend/src/config/api-config.ts`. För oss är det SupportManagement och JsonSchema.
- En README på svenska med stegen: klona med `npx tiged`, installera, skapa `.env`-filerna och fyll i `CLIENT_KEY` och `CLIENT_SECRET` från vår WSO2-applikation.

Det här gör vi själva:

- Kopierar in `components/json` från AOT-katlan: widgets, templates, `schema-conditions.ts` och validatorn (se ovan).
- Konfigurerar inloggningen mot Fake IdP, som studenterna har tillgång till.

Mappen `admin` är ett färdigt administrationsgränssnitt som genererar listor och formulär från API:t. Det är byggt för enkla resurser och passar troligen inte vår adminpanel för scheman, med validering, versioner och etikettträd. Det ska vara ett medvetet beslut om vi behåller den eller inte.

En rimlig första tekniska uppgift: skapa repot från web-app-starter, logga in via Fake IdP, kopiera in `components/json` och rita upp exemplet i [riktlinjen](riktlinje-formularscheman.md).
