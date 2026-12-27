# Portfolio cache policy

Astro uses this small CommonJS adapter via the root npm override. It extends the unmodified BSD-2-Clause [http-cache-semantics](https://github.com/kornelski/http-cache-semantics) release installed under the alias `upstream-cache-policy`. Its version and integrity are pinned in the lockfile. The upstream license is retained here.

GitHub [withdrew the original advisory](https://github.com/advisories/GHSA-ch52-4w7c-c8xp) on October 28, 2026. Requiring revalidation for restricted entries even when the caller accepts stale data remains a local policy. The upstream shared-cache opt-ins for explicitly public and immutable responses are preserved. No cache code runs on the deployed static site.

The adapter uses internal hooks, so review the upstream changes before bumping the pinned dependency. Run `npm run test:cache-security` to check the actual policy resolved by Astro, including restoration, revalidation, response status and stale fallbacks. When upstream behavior satisfies the same requirements, remove the adapter, its dependency and the root override together, update the identity assertion and retain the behavioral tests.
