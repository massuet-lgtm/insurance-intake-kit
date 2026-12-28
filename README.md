# insurance-intake-kit

[![CI](https://github.com/massuet-lgtm/insurance-intake-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/massuet-lgtm/insurance-intake-kit/actions/workflows/ci.yml)

Bilingual (English/Spanish) lead-intake starter for small independent insurance
agencies. It validates a lead, normalizes the contact fields, builds a dedupe
key, and ships the questions an agent usually needs before quoting auto, home,
flood, or health.

Version 0.1.0. MIT licensed.

## What it is

A TypeScript library with no framework attached. You can call it from a Node
script, a serverless function, or the plain HTML demo in `examples/`.

A lead has:

- contact: first name, last name, email, US phone, ZIP
- line of business: `auto`, `home`, `flood`, or `health`
- consent: a TCPA flag that must be `true`, plus optional `recordedAt` and `text`
- language preference: `en` or `es`
- source: website, phone, referral, walk-in, social, or other
- optional notes

Validation uses [Zod](https://zod.dev). Error text and field labels ship in
English and Spanish.

## Why it exists

Small agencies, including Hispanic-owned agencies, often take the first lead
in a notebook, a spreadsheet, or a form that only works in English. A full CRM
or quoting suite can cost more than that workflow is worth.

This kit is the small piece in front of those tools: capture the lead cleanly,
in the language the person asked for, and know which questions are still blank
before anyone spends time on a quote.

## Limits

- The library stores and checks intake data. Quoting, binding, and carrier
  rules stay with the agency and the carrier.
- `consent.tcpa` records that the person agreed to be contacted. Optional
  `consent.recordedAt` (ISO-8601) and `consent.text` store when consent was
  given and the sentence that was shown. None of these fields decide whether a
  later call or text is legal. That depends on the words you showed, the
  channel, and current law. The included consent sentence is sample wording.
- Checklists are common quoting questions. They are not a full application and
  they are not a carrier form.
- Name casing is a simple title-case helper. Particles such as `de` and `la`
  stay lowercase inside a multi-word name, and `O'Brien` keeps the capital
  after the apostrophe. Names that start with Mc or Mac are not special-cased
  (`mcdonald` becomes `Mcdonald`). A name must contain a letter. Control
  characters are rejected.
- Phone normalization accepts NANP numbers (`+1`), including Puerto Rico and
  other +1 territories. International numbers outside `+1` are rejected.
- `leadSchema` expects a lead that is already normalized. Call `validateLead`
  for raw form input.
- The library does not escape HTML or CSV. If you render or export a lead,
  escape the values in that layer. Names and notes can contain characters that
  are unsafe in HTML or spreadsheet formulas.
- The package name on npm will be `insurance-intake-kit`. It is not published
  yet.

The library does not make network calls. The demo does not submit the form
anywhere.

## Install

Node.js 18 or newer.

From this repository:

```bash
npm install
npm test
npm run build
```

`npm install` builds `dist/` for local use. Once the package is published:

```bash
npm install insurance-intake-kit
```

Until then, a git install also works. The `prepare` script builds it.

```bash
npm install github:massuet-lgtm/insurance-intake-kit
```

## Usage

```ts
import { getChecklist, validateLead } from "insurance-intake-kit";

const result = validateLead(
  {
    contact: {
      firstName: "maría",
      lastName: "de la cruz",
      email: " Maria@Example.com ",
      phone: "(305) 555-0134",
      zip: "331011234",
    },
    lineOfBusiness: "auto",
    consent: {
      tcpa: true,
      recordedAt: "2026-12-23T21:00:00.000Z",
      text: "Acepto que me contacten por teléfono o mensaje de texto sobre esta solicitud de cotización.",
    },
    language: "es",
    source: "referral",
  },
  "es", // language of the error messages
);

if (result.ok) {
  result.lead.contact.phone; // "+13055550134"
  result.lead.contact.lastName; // "de la Cruz"
  result.lead.contact.zip; // "33101-1234"
  result.dedupeKey; // "+13055550134|maria@example.com|auto"
}

const questions = getChecklist("auto");
questions[0]?.prompt.es; // "Código postal donde se guarda el vehículo"
```

The second argument to `validateLead` is only the language of the errors. The
lead's own `language` field is the person's preference, and it can differ.

A failed result looks like this:

```ts
{
  ok: false,
  errors: [
    {
      path: "contact.phone",
      code: "phone",
      message: "Escriba un teléfono válido de 10 dígitos en EE. UU.",
    },
  ],
}
```

### Dedupe key

`dedupeKey({ phone, email, lineOfBusiness })` returns
`+1XXXXXXXXXX|email@domain|line`, or `null` when one of those three values
cannot be normalized.

The same person shopping for auto and home gets two keys. Two people who share
a phone and an email collide. Use it to spot a duplicate intake, not as a
household id.

### Normalizers

| Input | Output |
| --- | --- |
| `(305) 555-0134` | `+13055550134` |
| ` Maria@Example.com ` | `maria@example.com` |
| `331011234` | `33101-1234` |
| `DE LA CRUZ` | `de la Cruz` |

You can call `normalizeUsPhone`, `normalizeEmail`, `normalizeUsZip`, and
`normalizePersonName` on their own.

### Labels

`messages.en` and `messages.es` have the same keys. `translate("es", "errors.phone")`
reads one message. Checklist copy lives on each question as `{ en, es }`,
because those strings are the question itself.

### Checklists

```ts
import { getChecklist } from "insurance-intake-kit";

for (const item of getChecklist("flood")) {
  console.log(item.required, item.prompt.en);
}
```

Each item has an `id`, a `required` flag, an `input` of `text`, `number`,
`date`, `yes-no`, or `select`, and bilingual `prompt` text. `yes-no` answers
are the values `yes` and `no`. Hints are optional and bilingual when present.

Health questions ask for ages, not Social Security numbers, and they do not
store household income. A hint on the subsidy question says to collect income
in the agency's own secure process.

## Demo

`examples/demo.html` is a single page with no framework and no CDN. It reads
labels, checklists, and `validateLead` from the built library.

```bash
npm run build
python3 -m http.server 8080
```

Open `http://localhost:8080/examples/demo.html`. The language toggle switches
the form, the checklist, and the errors. Nothing you type is sent anywhere.
Use **Fill with sample data** to try a fictional lead.

## Scripts

| Script | What it does |
| --- | --- |
| `npm test` | Vitest: validation, normalization, dedupe, English/Spanish key parity, and bundle smoke when `dist/` exists |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | ESM, CommonJS, type declarations, and a browser bundle |
| `npm run prepare` | Runs the build. Used by a local or git install |

`prepublishOnly` runs the build so a future npm tarball contains `dist/`.
Publishing is a separate step. This repository does not publish itself.

## Roadmap

- More lines, such as renters, life, and commercial auto
- Agency-defined lead sources without forking the enum
- A typed schema for saved checklist answers
- Optional thin adapters for a UI framework, kept out of the core package
- State-specific question packs
- A more careful name normalizer for Mc and Mac, if it can be done without guessing

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © 2026 Enrique Massuet

## En español

`insurance-intake-kit` es un kit pequeño para agencias independientes que
reciben prospectos en inglés y en español. Valida el contacto, normaliza el
teléfono de EE. UU., el correo, el código postal y el nombre, arma una clave
para detectar duplicados y trae las preguntas habituales para cotizar auto,
hogar, inundación y salud.

Sirve como punto de partida para una agencia pequeña, incluida una agencia de
dueños hispanos, que necesita una entrada de prospectos clara sin pagar un
software grande el primer día.

No cotiza con aseguradoras y no reemplaza el criterio de la agencia. La
casilla de TCPA guarda un sí. También puede guardar la hora y el texto del
consentimiento. No decide si una llamada o un texto posterior cumple la ley.
Las listas de preguntas son un comienzo, no la solicitud de una aseguradora.

La instalación, el ejemplo de código y cómo contribuir están arriba, en inglés.
Las etiquetas y los errores viven en `src/i18n.ts`. El formulario de ejemplo
está en `examples/demo.html` y cambia de idioma con un botón.
