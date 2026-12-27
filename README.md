# Portfolio — Ethan Brosselard

Bilingual static portfolio for Ethan Brosselard, built with Astro, strict TypeScript, Tailwind CSS, and typed MDX content collections.

The public site is available at <https://ethanbrosselard.com>. French is served at the root and English under `/en/`.

## Local development

Use Node.js 24 LTS or newer and npm 11 or newer. Install the exact dependency versions from `package-lock.json`, then start Astro:

```sh
nvm use
npm ci
npm run dev
```

Copy `.env.example` only when a local build needs documented environment variables. Never commit a populated `.env` file.

## Validation

```sh
npm run verify
npm run test:coverage
npm run test:e2e
npm run test:lighthouse
npm run check:links
```

Install the supported browser engines when required:

```sh
npx playwright install --with-deps chromium firefox webkit
```

`npm run verify` checks formatting, the Node/npm toolchain, bilingual project parity, media provenance, resume PDF freshness, redirect logic, Astro and TypeScript diagnostics, and three build modes:

- an indexable build with a reserved HTTPS origin;
- a fully `noindex` preview build;
- a build without `SITE_URL`, which must not emit misleading absolute metadata.

The verification gate also requires 100% line, branch, and function coverage for the pure validation libraries that parse content, check links and media, fingerprint resumes, and compare deployment artifacts. Astro rendering and browser behavior are covered separately by build, Playwright, Axe, and Lighthouse tests because source-instrumentation percentages do not describe those generated pages faithfully.

For a production-style local build, provide an HTTPS origin without a path:

```sh
SITE_URL=https://example.com SITE_NOINDEX=false npm run build
```

Brand assets are deterministic PNG files generated from the Violet Field visual system:

```sh
npm run generate:brand-assets
```

Use `npm run generate:brand-assets -- --portfolio-only` to regenerate the favicon, Apple touch icon and French and English portfolio cards without refreshing the dedicated project cards. The generated images remain versioned in `public/`. Their source, dimensions, byte budgets and SHA-256 hashes are recorded in [`docs/media-provenance.json`](docs/media-provenance.json).

The HTML and PDF resumes share one structured source. Regenerate both PDFs after a relevant source change:

```sh
npm run generate:resume-pdfs
```

## Deployment verification

The same read-only smoke-test engine validates preview and production Workers deployments.

Preview:

```sh
npm run test:deployment -- \
  --url https://staging-portfolio.account-subdomain.workers.dev \
  --mode preview \
  --report deployment-reports/preview.json
```

Production:

```sh
npm run test:deployment -- \
  --url https://ethanbrosselard.com \
  --mode production \
  --check-http-redirect \
  --redirect-from https://www.ethanbrosselard.com \
  --report deployment-reports/production.json
```

Preview smoke tests can authenticate through Cloudflare Access with `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET`. These values belong only in protected GitHub environment secrets and must never be stored in the repository or reports.

Production uses `SITE_URL=https://ethanbrosselard.com` and `SITE_NOINDEX=false`. Previews use `SITE_NOINDEX=true` and remain protected by Cloudflare Access. The site enables no browser-side analytics, tracking cookies, form, account, or embedded third-party content.

## Repository structure

- `src/pages/`: French and English routes.
- `src/components/pages/`: page implementations shared across languages.
- `src/content/projects/`: one MDX entry per project and language.
- `src/data/profile.ts`: shared public identity and links.
- `src/data/resume.json`: structured bilingual resume content.
- `src/i18n/copy.ts`: localized interface copy.
- `src/styles/global.css`: Violet Field tokens and global behavior.
- `docs/public-content-record.md`: approved publication decisions not encoded in runtime sources.
- `docs/architecture.md`: technical and content architecture.
- `docs/deployment-runbook.md`: preview, production, and rollback procedure.
- `skills/maintain-portfolio/`: repository-specific maintenance instructions.

The portfolio build never depends on the local Palimia or Ludosaic repositories. Approved text and media must be curated into this repository.

## License

Original software source code is available under the MIT License. Portfolio copy, biographical and resume data, project narratives, visual identity, generated visual assets, PDFs, and other personal or creative content are excluded from that grant and remain all rights reserved. See [`LICENSE`](LICENSE) for the exact scope.
