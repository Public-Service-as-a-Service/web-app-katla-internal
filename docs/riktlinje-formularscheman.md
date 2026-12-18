# Riktlinje för formulärscheman

Hur vi skriver JSON-scheman och UI-scheman för våra formulär. Gäller både formulär vi skriver för hand och det adminpanelen ska publicera.

## Grundregel: vi följer AOT:s författarkontrakt

AOT-teamet har redan skrivit ett kontrakt för scheman som redigeras utan byggsteg, alltså precis vårt läge: [schema-control-assumptions.md, avsnitt 6](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/docs/schema-control-assumptions.md). Draken ritar upp formulären med samma regler, så vi skriver inget eget. Läs hela avsnitt 6. Nedan står det viktigaste och det som är nytt för LoP.

Vi mätte senaste versionen av alla 40 scheman i JsonSchema (test) 2026-11-30. AOT:s ansökningsformulär följer kontraktet.

## Reglerna i korthet

### JSON-schemat

1. **Dialekt**: `"$schema": "https://json-schema.org/draft/2020-12/schema"`, alltid.
2. **Schemanamn**: namespace plus hela etikettvägen i gemener, ihopsatt med `_`. Etikettträdet är `CATEGORY → TYPE → SUBTYPE`, så `aot_alcohol_serving_permit_application_permanent_serving` är `aot` / `alcohol` / `serving_permit_application` / `permanent_serving`. Namnet kan inte ändras när det första ärendet är sparat. Ett felstavat namn ger inget fel, bara en ärendetyp utan formulär.
3. **Egenskapsnamn** är engelsk camelCase och slutar aldrig på `_<siffror>`. **Värden** (`const`) är engelsk `UPPER_SNAKE_CASE`.
4. **Val** skrivs som `oneOf` av `const` med `title`. Aldrig `enum` eller `anyOf` för ett val: med `enum` förifyller formuläret det första alternativet, ett svar användaren aldrig gett.
5. **Villkor** skrivs som `allOf: [{ "if": …, "then": … }]` på objektets nivå.
   - Fält som visas och döljs ska ligga på roten. Villkorsmotorn kan bara visa rotegenskaper.
   - `if.properties` paras alltid med `if.required`.
   - `then.required` betyder _synligt och obligatoriskt_. `then.properties: { "fält": true }` betyder _synligt_.
   - Ett villkorat fält står aldrig i objektets egen `required`.
   - Inget `else`, det läses inte.
   - I `if` får bara `const`, `enum`, `properties`, `required`, `contains`, `allOf`, `anyOf`, `oneOf` och `not` användas.
6. **Struktur**: inga `$ref` eller `$defs`. Formulärmotorn stöder dem inte, och villkor slutar tyst att fungera inuti dem. Upprepa hellre ett block. Nästla bara med objekt och listor av objekt.
7. **Typer och format**: håll er till `string`, `object`, `array`, `boolean` och `integer`, och formaten `date`, `time`, `email` och `uuid`. Det är vad som används i dag.
8. **Bilagor** deklareras på roten:

   ```json
   "x-attachments": [{ "key": "UPPER_SNAKE_CASE", "label": "…", "description": "…", "requiredWhen": { … } }]
   ```

   - `key` är samma som bilagans syfte (attachment purpose) i SupportManagement, och samma i alla scheman.
   - `"requiredWhen": {}` betyder alltid obligatorisk. Saknas `requiredWhen` är bilagan frivillig.
   - JsonSchema validerar inte bilagor. Det gör appen.

9. **Stopp**: ett svar som gör att ärendet inte får skickas alls skrivs som `x-stops: [{ "when": …, "text": "…" }]` på roten.
   - Använd det när svaren är giltiga men ärendet inte är möjligt, till exempel att man inte uppfyller kraven för formuläret. Ett fält som är fel ifyllt hör hemma i vanliga schemaregler.
   - `text` förklarar varför och visas under det sista fältet i `when.required` så fort svaren stämmer. Ärendet går inte att skicka.
   - `when` följer samma regler som `if` (punkt 5), pekar bara på rotegenskaper och kräver minst ett fält i `required`.
   - Ett utkast går att spara även när ett stopp gäller. Det är bara inskicket som nekas.
   - `text` översätts inte.
   - Bara appen kontrollerar stopp. JsonSchema och SupportManagement hoppar över nycklar som börjar med `x-`.
10. **Text och språk**: `title`, `description` och bilagornas `label` skrivs på svenska. Maskinvärden (egenskapsnamn och `const`) översätts aldrig. LoP:s formulär är troligen bara på svenska. Behövs fler språk följer vi AOT-katlans [json-schema-localization.md](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/docs/json-schema-localization.md) med `x-i18n`, inget eget.

### UI-schemat

1. **Widgets**: bara de kanoniska namnen, som är samma i Draken och katlorna: `TextWidget`, `RadiobuttonWidget`, `CheckboxWidget`, `CheckboxGroupWidget`, `SelectWidget`, `ComboboxWidget`, `DateWidget`, `TimeWidget`, `TexteditorWidget`. Ett okänt namn kraschar inte formuläret: fältet får standardkomponenten för sin typ, ostylad, och en varning skrivs i webbläsarens konsol. `TextareaWidget` finns också men är rich text, se Fällor.
2. **Sektioner**: `ui:sections` med `id`, `title`, `icon`, `defaultOpen` och `fields`. Varje fält står i exakt en sektion. Sektionernas `id` ändras inte, översättningar binder mot dem.
3. **Övrigt**: `ui:order`, `ui:description` och `ui:options` (till exempel addable, orderable, addButtonLabel och itemTitle för listor). itemTitle ger raderna rubriker som "Period 1", "Period 2"; utan den heter de "Rad 1", "Rad 2".

### Versioner

- Versionsnumret är en sträng med två delar. Första versionen är `1.0`, och varje ny version höjer den andra delen: `1.1`, `1.2` och så vidare. Id:t blir `2281_<namn>_<version>`.
- Ändra utseendet (ordning, widgets, hjälptexter): `PUT` på UI-schemat. Tänk på att det också ändrar hur redan sparade ärenden visas.
- Ändra datan (nytt fält, nytt krav, nya val): ny version av JSON-schemat. Ärenden som redan finns pekar på sin version via `schemaId`.

## Fällor

- `TextareaWidget` och `textarea` ger en rich text-editor som sparar HTML, inte vanlig text. Det finns ingen widget för vanlig text på flera rader.
- `TimeWidget` kräver `"format": "time"` i JSON-schemat, annars avvisas värdet först när ärendet skickas.
- Ett villkor som pekar på ett fält som inte finns gör att det villkorade fältet aldrig visas.
- Ett schema utan UI-schema fungerar, men utan sektioner och med standardwidgets.

## Nytt för LoP

Det här är inte bestämt än. Det ska tas fram tillsammans med LoP och Henrik:

1. **Anställd i stället för företag.** AOT har fasta rotnycklar för företag och serveringsställe som Draken läser. LoP behöver motsvarande fasta nycklar för den anställda och anställningen, så att Draken och appen hittar dem på samma ställe i alla LoP-formulär.
2. **LoP:s namespace och etiketter.** Schemanamnen följer LoP:s etikettträd i SupportManagement. Vi behöver se trädet innan vi döper något.
3. **Bilagornas `key`.** De måste finnas som bilagesyften i LoP:s metadata i SupportManagement.

## Exempel

Bara en illustration, inte ett riktigt LoP-formulär. Namnet antar etikettvägen `salary` / `extra_disbursement` och ett namespace `lop`.

Schemanamn: `lop_salary_extra_disbursement`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Extra utbetalning",
  "type": "object",
  "required": ["disbursementType", "date"],
  "properties": {
    "disbursementType": {
      "title": "Vad gäller utbetalningen?",
      "type": "string",
      "oneOf": [
        { "const": "OVERTIME", "title": "Övertid" },
        { "const": "ADDITIONAL_HOURS", "title": "Fyllnadstid" },
        { "const": "OTHER", "title": "Annat" }
      ]
    },
    "date": { "title": "Datum", "type": "string", "format": "date" },
    "otherDescription": {
      "title": "Beskriv vad det gäller",
      "type": "string",
      "minLength": 1
    }
  },
  "allOf": [
    {
      "if": {
        "properties": { "disbursementType": { "const": "OTHER" } },
        "required": ["disbursementType"]
      },
      "then": { "required": ["otherDescription"] }
    }
  ],
  "x-attachments": [
    {
      "key": "SUPPORTING_DOCUMENT",
      "label": "Underlag",
      "requiredWhen": {
        "properties": { "disbursementType": { "const": "OTHER" } },
        "required": ["disbursementType"]
      }
    }
  ]
}
```

```json
{
  "ui:sections": [
    {
      "id": "disbursement",
      "title": "Utbetalning",
      "icon": "wallet",
      "defaultOpen": true,
      "fields": ["disbursementType", "date", "otherDescription"]
    }
  ],
  "ui:order": ["disbursementType", "date", "otherDescription"],
  "disbursementType": { "ui:widget": "RadiobuttonWidget" },
  "date": { "ui:widget": "DateWidget" },
  "otherDescription": { "ui:widget": "TextWidget" }
}
```

## Vad adminpanelen ska kontrollera innan publicering

Reglerna ovan är också adminpanelens kravlista. AOT-katlan kontrollerar redan en del i [schema-contract.ts](https://github.com/Sundsvallskommun/web-app-katla-external/blob/develop/backend/src/utils/schema-contract.ts). Minst:

1. Dialekten är 2020-12 och schemat går att kompilera.
2. Inga `$ref` eller `$defs`.
3. Varje villkor, varje `requiredWhen` och varje `x-stops.when` pekar bara på fält som finns, och stoppen bara på rotegenskaper.
4. Varje stopp har `text` och minst ett fält i `when.required`.
5. Bara tillåtna nyckelord i `if`.
6. Varje widgetnamn finns i listan.
7. Varje fält står i exakt en sektion.
8. Schemanamnet motsvarar en riktig etikettväg i LoP:s metadata.
9. Bilagornas `key` finns som bilagesyften i LoP:s metadata.
