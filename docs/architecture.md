# Portfolio architecture

## Principles

1. Generate a fast static site that is straightforward to host.
2. Maintain factual and structural parity between French and English.
3. Separate shared facts, localized interface copy, and project narratives.
4. Hide incomplete fields and never invent personal information.
5. Add client-side JavaScript only for useful progressive enhancement.

The implemented visual system is documented in [`docs/design-system.md`](design-system.md). `src/styles/global.css` remains the executable source for its tokens.

## Content flow

```text
profile.ts + copy.ts + projects/*.mdx
                 ↓
          Astro components
                 ↓
          FR and EN pages
                 ↓
           static build
```

## Internationalization

French is the default language. English routes live under `/en/`. Every route explicitly provides its translated equivalent to the language selector; the site performs no automatic locale redirect.

Indexable pages publish reciprocal French, English, and `x-default` alternates. `x-default` points to French. Build validation checks that every alternate resolves and points back correctly. The bilingual 404 page publishes no canonical URL, alternate, or structured data.

## Projects

Each project has one MDX entry per language. `src/lib/project-schema.mjs` is shared by Astro and the Node content validator; `js-yaml` parses frontmatter with a data-only JSON schema and rejects duplicate keys. Frontmatter contains card, metadata, publication, visual, stack, and optional metric data. The body contains the longer narrative.

Supported publication states:

- `draft`: not rendered;
- `teaser`: a short technical overview based only on validated facts;
- `published`: a reviewed complete case study.

The homepage and project index use `ProjectList.astro`. The homepage selects featured entries, and both views exclude drafts and sort by `order`. The first project spans the grid. The current order is Homelab, Palimia, Ludosaic. Each card uses its localized `shortSummary` as a question. The project page pairs that question with the answer in `cardDecision` and an expandable sequence of steps.

Homelab retains the `zaykohub` slug and the `teaser` publication state. Its hardware is installed and private services are being configured. The diagram describes a target design, and the recovery tests are local. Palimia and Ludosaic are independently developed projects with reviewed case studies. Their deployment status is separate from editorial publication.

`ProjectPreview.astro` renders the same media on cards and project pages. For infrastructure entries, `Infrastructure.astro` groups native radio controls by project slug and associates each control with a localized explanation from `copy.ts`. CSS reflects the selection locally. The diagram makes no network requests and reads no infrastructure state. Application previews use the local image registry with priority loading on detail pages and lazy loading on cards.

`scripts/validate-content-parity.mjs` requires one French and one English entry for every slug. It checks publication state, order, featured state, stack, visual, metric values, and equivalent narrative depth. Titles, labels, summaries, and narratives remain naturally localizable.

## Domain, indexing, and social metadata

The build never invents a domain.

- Without `SITE_URL`, internal links remain relative and the build emits no canonical URL, sitemap, or absolute social-image URL.
- With a valid final HTTPS origin in `SITE_URL`, Astro emits canonical URLs, `og:url`, absolute JSON-LD URLs, `robots.txt`, the official sitemap, and absolute social-image URLs.
- The 404 page is excluded from the sitemap.
- With `SITE_NOINDEX=true`, every page becomes `noindex, nofollow`; `robots.txt` blocks crawling; sitemap, canonical, alternates, JSON-LD, and social metadata are removed.

The `noindex` mode reduces accidental indexing risk but does not replace Cloudflare Access or another network restriction for previews.

`scripts/generate-brand-assets.mjs` renders the 64 × 64 favicon, 180 × 180 Apple touch icon and 1200 × 630 sharing cards from HTML and CSS. The two portfolio cards use the name from `profile.ts` and the homepage title and specialties from `copy.ts`. Their versioned URLs live in `profile.socialCards`. When the design changes, update the version to distinguish the new images while retaining the original file paths. PNGs are checked into `public/`. Production builds do not run Chromium.

Pages default to the portfolio card in their language. Homelab inherits this default. Palimia and Ludosaic each override it with a project card. A custom card requires both `socialImage` and localized `socialImageAlt` in the paired project entries.

`docs/media-provenance.json` records every publishable media file, its source, SHA-256 hash, dimensions when applicable, and byte budget. Validation rejects missing or unlisted media, modified hashes or dimensions, budget overruns, and bundled fonts. Approved application captures live under `src/assets/projects/<slug>/` and are imported by the paired MDX entries. `ProjectCapture.astro` uses Astro's image pipeline for responsive WebP sizes, explicit dimensions and lazy loading, and links to the full-size capture. Capturing applications is a separate local editorial operation; the portfolio build never reads or starts their repositories. The interface distributes no video, standalone third-party artwork or font files. Since Ethan’s October 3 request, reviewed Palimia captures may include real movie posters supplied by TMDB. Their source and credits are recorded in the media manifest and the paired case studies; this exception does not permit unrelated standalone artwork or external embeds.

## Security and privacy

Astro generates a CSP for each page. Inline theme and JSON-LD scripts appear after the CSP meta element, and their exact contents are authorized through SHA-256 hashes that build validation recalculates.

`public/_headers` defines the security headers supported by Workers Static Assets. The Cloudflare custom domain terminates TLS and advertises one year of HSTS without `includeSubDomains` or preload while the broader subdomain policy remains deliberately limited.

The public artifact contains no Worker runtime code, Function, binding, origin service, database, application secret, form, account, or dynamic API. Only the static contents of `dist/` are deployed.

The only browser storage used by the application is the `portfolio-theme` preference. The artifact sets no response cookie. Validation blocks unauthorized external resources, embeds, storage or sending APIs, tracking mechanisms, and `Set-Cookie` responses.

The versioned configuration disables Workers Logs, log exports, Wrangler telemetry, dependency instrumentation, and browser-side analytics. Cloudflare still processes network data needed to deliver and protect the site and can produce aggregate technical metrics. The privacy policy documents this distinction. Any change to this scope must update CSP, applicable legal text, and build validation in the same task.

## Hosting and deployment

Node.js 24 LTS generates `dist/`; Cloudflare Workers Static Assets publishes only that directory. `wrangler.jsonc` preserves Astro trailing-slash URLs and serves `404.html` with an HTTP 404 status. No Astro Cloudflare adapter is required while output remains static. Because `SITE_URL` is build-time data, a domain change requires a new build and deployment.

GitHub Actions is the normal publication path:

1. Pull requests run the complete validation suite without Cloudflare secrets.
2. An authorized maintainer can trigger a private preview from the workflow definition on `main`, with an exact Git reference and alias.
3. A secret-free job validates the requested reference and builds `dist/` with `SITE_NOINDEX=true`.
4. A separate protected job loads trusted tooling from `main`, revalidates the artifact, receives the Cloudflare token, and uploads an unpromoted Workers version.
5. The preview workflow proves that anonymous access is blocked by Cloudflare Access before running an authenticated smoke test.
6. A production deployment runs only after complete validation of the current `main` SHA, with `SITE_URL=https://ethanbrosselard.com` and `SITE_NOINDEX=false`.

Secrets remain in protected GitHub environments and never enter the repository, build artifact, or report. Preview and production workflows remain governed by separate explicit enablement variables.

Workers uses revalidation for HTML and long-lived immutable browser caching only for fingerprinted `/_astro/` assets. Remote smoke tests verify both policies. Cloudflare manages the custom-domain DNS record and TLS certificate. `www` permanently redirects to the apex while preserving the path and query string.

## Static validation

`npm run verify` checks:

- formatting;
- 100% line, branch, and function coverage for the pure validation libraries;
- Node, npm, CI, Wrangler, and Dependabot consistency;
- Workers configuration;
- bilingual project parity;
- media provenance;
- resume PDF freshness;
- Astro and TypeScript diagnostics;
- an indexable build with a reserved HTTPS origin;
- a fully `noindex` preview build;
- a build without a domain.

The coverage gate targets deterministic library code for deployment artifacts, external links, media provenance, project parsing, resume fingerprints, and route generation. Build-time Astro components and browser scripts use behavior-level coverage instead: every public route is built and inspected, then exercised through the browser matrix. This avoids presenting a source-instrumentation percentage as proof that generated HTML, CSS, accessibility, or browser behavior is correct.

`scripts/validate-build.mjs` checks routes, internal reachability, French/English pairs, titles, descriptions, Open Graph locales, sitemap, robots directives, CSP hashes, JSON-LD, document languages, heading hierarchy, main landmarks, current-page state, control names, external-resource restrictions, tracking restrictions, required Violet Field tokens, theme parity, primary contrast ratios, HTML/CSS/JavaScript budgets, placeholders, and common secret patterns.

## Browser validation

`npm run test:e2e` tests all public routes in Chromium, Firefox, WebKit, and mobile Chromium and WebKit profiles. Coverage includes rendering, JavaScript and CSP errors, themes, saved and system preferences, localized control names and states, major links, real 404 behavior, skip-link behavior, DOM tab order, focus visibility, reduced motion, touch targets, 320 px overflow, and axe violations.

Every language selector is also followed in Chromium to prove that each French route resolves to its exact English equivalent and back. CI lints all GitHub Actions workflows with a checksum-verified pinned Actionlint binary before running Node-based validation.

Chromium also checks viewport widths corresponding to 200% and 400% reflow from a 1280 px desktop viewport. The site remains readable and navigable without JavaScript. Synthetic checks do not replace real browser zoom, a physical device, or screen-reader review.

Representative pages must remain below a CLS of 0.1 and an encoded transfer budget of 300 KiB. `npm run test:lighthouse` requires scores of at least 95 for performance, accessibility, best practices, and SEO, with LCP at or below 2.5 seconds, CLS at or below 0.1, and TBT at or below 200 ms. These are synthetic technical measurements, not field Core Web Vitals or user-impact claims.

## Deployment validation

`npm run test:deployment -- --url <https-origin> --mode <production|preview>` performs read-only assertions against a Workers origin. It checks all public bilingual routes, the real 404 response, CSP and headers, HTML and fingerprinted-asset cache policies, icons, metadata, robots directives, and sitemap behavior.

Production mode checks canonical URLs, alternates, JSON-LD, social cards, and the exact sitemap. Preview mode checks removal of all indexing signals. `--check-http-redirect` verifies a permanent HTTP-to-HTTPS redirect. Repeatable `--redirect-from` options verify permanent canonical redirects with preserved paths and query strings. Preview authentication headers are read only from external secrets and are never written to the optional JSON report.

## Resume artifacts

The HTML and PDF resumes share `src/data/resume.json`. Each job has a short bilingual homepage overview. The detailed examples use matching identifiers in both languages so skill links can point to individual examples inside the disclosure. The homepage and HTML resume show them in native disclosure controls; print styles omit those longer descriptions to preserve the concise one-page PDF. The portfolio never reads employer repositories during its build. PDF generation uses Playwright's `tagged` and `outline` options to preserve language and navigation structure.

`check:resume`, included in `verify`, compares each PDF with a conservative manifest covering relevant sources, Astro and TypeScript configuration, npm manifests, the lockfile, vendored dependency sources, and the generator. A source change may therefore require `npm run generate:resume-pdfs` even when the visible resume does not change. Freshness validation detects stale artifacts; it does not certify visual quality or PDF/UA compliance.

PDF semantic tests independently extract both documents, require one readable page, verify the declared language and title, check the role and employment objective, require intact section headings in reading order without removing spaces, check localized links, reject forms and placeholders, and require a structure tree. Print styles use normal letter spacing and a 10pt body with 9.5pt supporting text. These checks do not certify compatibility with every applicant tracking system, formal PDF/UA compliance, or a manual assistive-technology review.

## Application resume variants

`candidatures/` contains the three approved application bases in FR/EN, their PDF/HTML outputs and a portable generator. `npm run generate:resume-variants` builds the current site, then derives all six variants from `src/data/resume.json`, applying only the titles, summaries and order declared in `candidatures/variantes.json`. The generator validates one page, document language, tagging and key resume content for every PDF. Generated HTML carries its own styles for offline use and is excluded from formatting; the source JSON and generator remain formatted. The local validation report is ignored.

This folder is outside Astro's public artifact and adds no route or public download. The general resume remains the only website CV. The generator resolves all paths from its own location and uses the project's installed dependencies, without a dependency on the original Documents folder.

## Future content

The content model can add future AI work, tools, articles, and projects from other domains without changing the overall architecture. Ethan's positioning must not depend on one stack or the two initial projects.

## Audit remediation contracts — September 2026

- `src/data/routes.json` holds the static FR/EN routes used by interface copy. `scripts/route-catalog.mjs` derives project routes, language pairs and metadata types from schema-validated paired content. Build, deployment and browser checks share that catalogue, while retaining independent assertions for public identity, privacy, reciprocal alternates and document metadata.
- `visual` selects a presentation (`cultural-library`, `game-tiles`, `infrastructure`, or neutral `typographic`), not a project identity. Titles, short summaries and game labels come from each project. A third project requires paired content and any approved media; it does not require another manual route list.
- A `published` project requires a dated `review` with factual and translation approval by Ethan and an explicit media/evidence disposition (`included`, `not-applicable`, or `withheld`, each explained). This records a real review; it is never a replacement for obtaining that review. Metrics require unique IDs, their nature, measurement date, context, source and explicit approval; these facts must match across languages and are displayed with the value.
- `src/data/resume.json` separates shared timeline facts from localized descriptions. `resume-schema.mjs` validates IDs, paired entries, dates, organizations and project links. `resume.ts` formats periods for each language; a null end means an explicitly confirmed ongoing position. Contact values and the canonical portfolio URL come from `profile.ts` and are shared by HTML and PDF.
- Media provenance accepts generated brand assets, explicitly approved captures and portraits, and reviewed official attribution marks. Reviewed media requires dated publication approval, source version, rights and FR/EN alternatives, without claiming a generator. Capture safety is `demo-data-only`, portraits use `approved-public-identity` and attribution marks use `third-party-attribution`; all reject embedded metadata. PNG, JPEG and WebP dimensions and byte hashes are verified; other formats are rejected until a suitable validation path exists. Ethan explicitly authorized application captures with demonstration data on October 2, 2026.
- The theme uses a native system/light/dark select with a stable accessible label. The desktop control includes a visible localized label; its compact 44 px mobile control shows a CSS screen, sun or moon icon for the selected preference; localized option labels remain in the native menu and its tooltip. The sticky header reserves its measured height and falls back to normal flow without JavaScript or when too tall. Focus is checked in both keyboard directions. Long headings wrap when visitor text spacing increases; cross-document animations are opt-in for `no-preference` only.
- External link checks retain dated structured results for verified, broken and inconclusive links; transient failures receive one bounded retry. CI uploads `docs/qa/external-links.json`. An inconclusive result still requires review and does not certify availability.
- Deployment smoke tests download both complete PDFs. With `--artifact-directory dist --revision <full SHA>`, they compare every served artifact file (HTML, scripts, styles, media, PDFs, robots and sitemap) byte-for-byte. `_headers` and `_redirects` are platform configuration and are checked separately, not fetched as public files. Reports retain the expected revision and artifact hash. Both deployment workflows require this comparison; manual availability-only checks explicitly report no verified artifact.

### Dependency baseline

The September 2026 toolchain baseline uses Node.js 24 LTS, npm 11, Astro 7.3.3, TypeScript 6, Playwright 1.63 and Wrangler 4.135. TypeScript 6 is the latest major accepted by `@astrojs/check` 0.9.10; TypeScript 7 remains deferred until that peer range supports it. The dependency graph resolves patched devalue, smol-toml, Sharp and SVGO releases without npm overrides. `npm ci`, `npm audit --audit-level=high`, builds, PDF generation, browser tests, media tests and Wrangler's local dry run validate this baseline.

Primary references: [Astro AVIF advisory](https://github.com/withastro/astro/security/advisories/GHSA-26w7-cxv4-gfx2), [Sharp advisory](https://github.com/lovell/sharp/security/advisories/GHSA-rgj7-g3m4-5g8c), [devalue advisory](https://github.com/advisories/GHSA-9rgm-9g3h-6x36), and [smol-toml advisory](https://github.com/advisories/GHSA-7w5x-hrqm-74c2). The direct `js-yaml` and Sharp development dependencies expose libraries already used by the build, so repository validators do not rely on undeclared transitive imports.

The portrait URLs, dimensions and localized alternatives are shared in `profile.ts`. Two metadata-free WebP files are served locally; `Portrait.astro` selects the suitable resolution. `project-previews.ts` maps the two reviewed applications to their existing capture assets; no sibling repository or runtime service is needed. Build/deployment Person checks and PDF social links now read approved facts from `profile.ts`, while independently enforcing schema shape, privacy and PDF/document behavior. Node 24 runs this data-only TypeScript module with native type stripping.

The October 2026 patch updates use Astro 7.3.5 and MDX 8.0.2. Merge validation on October 13 updates Wrangler to 4.150.0, Sharp to 0.35.5 and the resolved source-map-js dependency to 1.2.2. The historical baseline above is not a current audit clearance: see [the dependency security gate](dependency-security.md) for the applied fixes, remaining upstream advisory and release requirements.

The temporary local `http-cache-semantics` security fork is installed through a root dependency and npm override. Its security regressions run before the unchanged CI audit and within `verify`; provenance and replacement instructions are in [dependency security](dependency-security.md).
