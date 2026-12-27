# Dependency security gate

CI runs `npm audit --audit-level=high` against a clean installation. Run this separately from `npm run verify` for current results. The lockfile covers build and test dependencies as well as deployment tooling. Only static output is published.

## Scoped overrides

- SVGO 4.1.0 uses older CSS selector dependencies. Its npm override selects css-select 7 and css-what 8.1, bringing in domutils 4.1 or later. See the [domutils advisory](https://github.com/advisories/GHSA-42h4-gpjh-8xhf) and [css-what advisory](https://github.com/advisories/GHSA-4x64-245j-54h4). The media tests exercise selector matching through Astro's actual optimizer. When SVGO changes, check its dependency ranges, remove the version-scoped override if redundant, and rerun the audit and optimizer test.
- The [cache policy adapter](../vendor/http-cache-semantics/README.md) extends upstream 4.3.0. GitHub [withdrew the original advisory](https://github.com/advisories/GHSA-ch52-4w7c-c8xp). The portfolio keeps its stricter behavior for restricted entries. Nine existing regression cases failed with the unmodified library during the December 27 review. CI verifies the installed policy and its behavior before the audit.

## Updating

Use Node 24 and npm 11. Check `npm outdated`, update related packages together, and inspect the lockfile for unexpected major changes. Avoid forced audit downgrades. Validate with a clean install, the security gate, `npm run verify`, browser tests, Lighthouse and link checks. Recheck the local Wrangler dry run after a CLI change. See the [deployment runbook](deployment-runbook.md) for publication controls.
