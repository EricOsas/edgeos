# EdgeOS here.now publication
Canonical policy: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Latest 2026-11-07 authorization permits reviewed TASK-02 and UI-01/UI-02 fixes on the existing site after publisher/cloud safeguards pass. Other consolidation/research and queued implementations remain excluded. The commands below require reviewed assets, successful checks and a verified live base version.


Update only [keen-mango-7h4k.here.now](https://keen-mango-7h4k.here.now/). The Node publisher rejects other slugs. Node.js 18+ is sufficient; no build step or jq dependency.

Prepare a temporary asset folder from committed files: `index.html`, `css/app.css`, `css/design-tokens.css`, `js/app.js`, `js/accounts-view.js`, `js/attribution.js`, `sw.js`, `data/strategies.json`, `data/strategy-trades.json`, `data/strategy-profiles.json`, `assets/logos/metatrader5.png` and `assets/logos/myfxbook.png`. The current package has 12 files; chart PNGs are no longer runtime assets and are refused. Copy existing bytes without regenerating or transforming trading data. Publisher rejects extra/missing files, private paths, unlisted local HTML references and symbolic links before contacting the API. Keep engines, development documents, tests, logs and credentials outside this folder.

On Windows, build archive with `git -c core.autocrlf=false archive` and verify every extracted file against its commit blob. Dataset Git attributes retain original CRLF; default archive conversion must not change reviewed CSS/JS hashes.

Load the existing `~/.herenow/credentials` privately into the child process's `HERENOW_API_KEY` environment variable. Do not put the key in command arguments, source files or logs.

Before editing or publishing, read authenticated `GET /api/v1/publish/keen-mango-7h4k` and retain its `currentVersionId`. Compare published runtime files with the local baseline. If another writer changed the site, reconcile those changes before publishing; do not refresh the base merely to overwrite them.

Pass that verified version through `HERENOW_BASE_VERSION_ID`. The helper sends it as `baseVersionId` on the in-place PUT; the service rejects a stale base. Missing credentials or base version abort before any request.

From the prepared asset folder, run:

```powershell
node 'C:\Users\Administrator\Documents\Websites\edgeos\publish-here-now.mjs' keen-mango-7h4k
```

Keep `HERENOW_PASSWORD` unset; this release helper refuses access changes. It verifies the live base itself before PUT and retains the service's `baseVersionId` conflict gate. Every upload path must be unique and expected. Missing upload targets are accepted only when the base manifest proves identical hash, size and content type. HTTP errors or failed uploads abort without finalize. Authenticated requests/finalization stay on here.now; upload hosts receive no account credentials. Redirects are refused.

Success requires owner readback of the exact live version and all asset hashes, sizes and content types. Byte-identical publication may retain the previous live version. The helper then prints `EDGEOS_PUBLISH_OK`, exact URL, slug, `live_version_id` and asset count. Record this evidence in GitHub. Reopen the exact production URL in Chrome DevTools MCP and repeat desktop/mobile interaction checks in both themes. Keep fixes Awaiting User Verification.

Run `node tests/publish-check.mjs` (28 isolated safety cases) and `node tests/cloud-coverage-check.mjs`. Publisher fixtures intercept network requests and never publish fixtures.

Never commit credentials, API keys, passwords or `.herenow/` state.
