# EdgeOS here.now publication
Canonical policy: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). No production deployment during consolidation/research. The commands below require reviewed assets, successful checks and a verified live base version.


Update only [keen-mango-7h4k.here.now](https://keen-mango-7h4k.here.now/). The Node publisher rejects other slugs. Node.js 18+ is sufficient; no build step or jq dependency.

Prepare a temporary asset folder containing only `index.html`, `css/`, `js/`, `data/` and `charts/`. Copy existing files without regenerating or transforming trading data. Keep Python engines, development documents, tests, logs and credentials outside this folder. The publisher reads its current working directory.

Load the existing `~/.herenow/credentials` privately into the child process's `HERENOW_API_KEY` environment variable. Do not put the key in command arguments, source files or logs.

Before editing or publishing, read authenticated `GET /api/v1/publish/keen-mango-7h4k` and retain its `currentVersionId`. Compare published runtime files with the local baseline. If another writer changed the site, reconcile those changes before publishing; do not refresh the base merely to overwrite them.

Pass that verified version through `HERENOW_BASE_VERSION_ID`. The helper sends it as `baseVersionId` on the in-place PUT; the service rejects a stale base. Missing credentials or base version abort before any request.

From the prepared asset folder, run:

```powershell
node 'C:\Users\Administrator\Documents\Websites\edgeos\publish-here-now.mjs' keen-mango-7h4k
```

Keep `HERENOW_PASSWORD` unset unless the user explicitly requests an access change. HTTP errors or failed uploads abort without finalize. Successful publication prints `EDGEOS_PUBLISH_OK`, the exact site URL, slug and `live_version_id`.

Record the returned live version after success. Reopen the exact production URL in Chrome DevTools MCP, check published asset hashes, and repeat desktop/mobile-layout interaction checks in both themes. A successful upload alone does not establish browser correctness.

Run the isolated version/upload checks with `node tests/publish-check.mjs`. They intercept network requests and never publish fixtures.

Never commit credentials, API keys, passwords or `.herenow/` state.
