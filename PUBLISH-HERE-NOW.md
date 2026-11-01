# EdgeOS — here.now publish package (run on Frankfurt VPS)

here.now works on your Frankfurt VPS but is region-blocked on this NG-region local machine.
Publish runs on the VPS; the site source is already in GitHub `EricOsas/edgeos` (`main`).

## Prerequisites (VPS)
- Node.js 18+, Git, curl
- here.now account email: osamwonyi10@gmail.com

## 1. Get a here.now API key (agent code flow)
On the VPS, run once:

```bash
curl -sS https://here.now/api/auth/agent/request-code \
  -H "content-type: application/json" \
  -H "X-HereNow-Client: claude-code" \
  -d '{"email":"osamwonyi10@gmail.com"}'
```

Check osamwonyi10@gmail.com for the sign-in code, then:

```bash
curl -sS https://here.now/api/auth/agent/verify-code \
  -H "content-type: application/json" \
  -H "X-HereNow-Client: claude-code" \
  -d '{"email":"osamwonyi10@gmail.com","code":"<code from email>"}'
```

Save the returned `apiKey` yourself (never paste it in chat):

```bash
mkdir -p ~/.herenow && echo "<API_KEY>" > ~/.herenow/credentials && chmod 600 ~/.herenow/credentials
```

## 2. Deploy the site
```bash
cd /path/to/edgeos          # clone of EricOsas/edgeos, main branch
export HERENOW_API_KEY="$(cat ~/.herenow/credentials)"
export HERENOW_PASSWORD="<shared secret for EdgeOS>"   # private access per brief §14
node publish-here-now.mjs edgeos
```

Outputs `EDGEOS_PUBLISH_OK`, `site_url=...`, `slug=edgeos`, `live_version_id=...`.
The site is live at `https://edgeos.here.now/` (or a here.now-assigned slug if taken).
Access is password-protected (server-enforced; content not sent until password verified).

## 3. Republish on changes
```bash
git pull
export HERENOW_API_KEY="$(cat ~/.herenow/credentials)"
node publish-here-now.mjs edgeos
```
`--slug edgeos` performs an update with stale-base protection; version conflicts are reported, never force-replaced.

## Files in this package
- `publish-here-now.mjs` — Node.js three-step publisher (create → upload → finalize → set password). No jq dependency.
- `PUBLISH-HERE-NOW.md` — this file.
- `data/strategies.json` — real NT8+MT5 export data (built by `build_data.py`).

## Never commit
`~/.herenow/credentials`, `HERENOW_PASSWORD`, any API key.
