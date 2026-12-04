# Contributing

Thanks for helping improve this kit. It is a small library on purpose. A change
that keeps the public API easy to use is more useful than a large new surface.

## Setup

```bash
npm install
npm test
```

`npm install` builds `dist/`. The demo at `examples/demo.html` loads that build.

Before a pull request:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

GitHub Actions runs the same checks.

## What to keep true

- English and Spanish stay in step. Every key in `src/i18n.ts` needs both
  languages, and every checklist prompt, hint, and option label needs both.
- Sample data stays fictional. Use `example.com` emails and `555-01xx` phone
  numbers. Do not add real client data, secrets, API keys, or carrier logos.
- The TCPA field records a yes or a no. Do not describe the kit as legal
  advice or as a guarantee that a call or text is compliant.
- Checklists are questions an agent can start from. Do not present them as a
  complete carrier application.

## Pull requests

Open a pull request against `main`. Describe what changed and how you tested
it. If you add a line of business or a form field, add the labels, the Spanish
copy, and a test.

By participating, you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
