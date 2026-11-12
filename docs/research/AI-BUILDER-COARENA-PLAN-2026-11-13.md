# AI Builder — Coarena API connection plan

Date: 2026-11-13. Owner: Builder / AI-01 scope. Source of credentials: `C:\Users\Administrator\Documents\Codex\coarena.txt` (read locally, never committed, never printed).

## Constraints
- The site is public static HTML on here.now. A browser-side API key would be public. The key stays server-side only.
- No paid hosting without approval. The proxy is a local Node process until a free host is chosen (gate below).
- Allowlist, as the user specified: `claude-sonnet-5-5`, `claude-haiku-5-5`, `deepseek-v4-1-flash-1017`, `gemini-3-8-flash`, `glm-5-3-flash`. Any other model id is refused by the proxy even if Coarena lists it.
- Key lasts one year. Expiry must fail with a clear message, not a silent failure.

## Verified facts (2026-11-13, live probe, key redacted)
- `GET https://coarena.ai/api/v1/models` returns 200 with 18 models. Five match the allowlist.
- `POST https://coarena.ai/api/v1/chat/completions` returns OpenAI-shape `choices[0].message.content`.
- Unknown model returns 404 `model_not_found`.
- Feedback endpoint: `POST https://coarena.ai/api/v1/feedback` (not used yet).

## Architecture
1. `services/ai/coarena.mjs` — client. Allowlist, input caps (message length, max tokens), error mapping (auth, expiry, model, network). Never echoes the key.
2. `services/ai/server.mjs` — Node `http` server. Routes: `GET /api/ai/models` (allowlisted only), `POST /api/ai/thesis` (validated thesis → model reply), `POST /api/ai/feedback`. Binds `127.0.0.1` by default. CORS limited to configured origins. Fails closed when `COARENA_API_KEY` is absent.
3. Builder UI (`index.html`, `js/app.js`): model select filled from `/api/ai/models`; "Evaluate Thesis" calls the proxy; when no proxy answers, the log says "AI service not connected" instead of inventing a reply. Endpoint comes from `<meta name="edgeos-ai-endpoint">` so the public page stays key-free and empty by default.
4. Tests: `tests/ai-coarena.test.mjs` (node:test, fake fetch): allowlist, key never leaked, fail-closed without key, expiry mapping, input caps.

## Gates (not authorized by this batch)
- Hosting the proxy publicly (needs a free host choice; VPS option exists; no paid service).
- Storing the key as a GitHub secret for a future hosted workflow (not done here).
- Calling paid models for large prompts (only small probes used here).
- Publishing: the meta endpoint is empty, so the public page behaviour is unchanged except the honest status line. Publish is a separate gate.

## Acceptance for this batch
- Unit tests pass; proxy end-to-end smoke test against live Coarena returns a reply for an allowlisted model and refuses a non-allowlisted one.
- Builder shows the model list when the proxy runs and "not connected" when it does not; no console errors; both themes at 390px and 1440px.
- No key in any tracked file or in logs.
