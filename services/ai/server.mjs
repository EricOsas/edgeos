// Local AI proxy for the Builder. Holds the Coarena key server-side; the public site never sees it.
// Run: COARENA_API_KEY=... node services/ai/server.mjs   (binds 127.0.0.1 only)
import http from 'node:http';
import { createCoarena, ALLOWED_MODELS, AiError } from './coarena.mjs';

const PORT = Number(process.env.PORT || 8790);
const HOST = '127.0.0.1';
const ORIGINS = (process.env.AI_ALLOWED_ORIGINS || 'http://127.0.0.1:8771,http://localhost:8771').split(',');
const MAX_BODY = 16 * 1024;
const DEFAULT_MODEL = 'claude-sonnet-5-5';
const coarena = createCoarena({ apiKey: process.env.COARENA_API_KEY });

function send(res, status, payload, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  if (origin && ORIGINS.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers.Vary = 'Origin';
  }
  res.writeHead(status, headers);
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) { reject(new AiError('too-large', 'Request body too large', 413)); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(new AiError('invalid-json', 'Request body must be JSON', 400)); }
    });
    req.on('error', reject);
  });
}

function fail(res, error, origin) {
  if (error instanceof AiError) return send(res, error.status, { error: error.code, message: error.message }, origin);
  console.error('ai-proxy internal error');
  return send(res, 500, { error: 'internal', message: 'Unexpected AI service error' }, origin);
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const url = new URL(req.url, `http://${HOST}`);
  try {
    if (req.method === 'OPTIONS') return send(res, 204, {}, origin);
    if (origin && !ORIGINS.includes(origin)) return send(res, 403, { error: 'origin', message: 'Origin not allowed' });
    if (req.method === 'GET' && url.pathname === '/api/ai/health') {
      return send(res, 200, { configured: Boolean(process.env.COARENA_API_KEY), models: ALLOWED_MODELS }, origin);
    }
    if (req.method === 'GET' && url.pathname === '/api/ai/models') {
      return send(res, 200, { models: await coarena.models() }, origin);
    }
    if (req.method === 'POST' && url.pathname === '/api/ai/thesis') {
      const body = await readBody(req);
      const hypothesis = String(body.hypothesis || '').trim();
      const regime = String(body.regime || '').trim();
      if (!hypothesis || !regime) throw new AiError('invalid-input', 'Hypothesis and regime are both required', 400);
      const result = await coarena.complete({
        model: body.model || DEFAULT_MODEL,
        system: 'You review a trading strategy thesis. Be concise. Name the main risks and what evidence would falsify it. Do not invent results or trades.',
        user: `Hypothesis: ${hypothesis}\nRegime assumption: ${regime}`,
        maxTokens: 1200
      });
      return send(res, 200, result, origin);
    }
    return send(res, 404, { error: 'not-found', message: 'Unknown route' }, origin);
  } catch (error) {
    return fail(res, error, origin);
  }
});

server.listen(PORT, HOST, () => console.log(`ai-proxy listening on http://${HOST}:${PORT}`));
