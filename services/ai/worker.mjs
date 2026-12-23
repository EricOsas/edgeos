// Cloudflare Worker version of the Builder AI proxy. Same routes as services/ai/server.mjs,
// but the Coarena key lives in the Worker secret store, not on this machine.
// Deploy: Workers dashboard -> paste this file -> secret COARENA_API_KEY -> deploy.
import { handleAccountsRequest } from '../accounts/api.mjs';
import { ownerGate } from '../accounts/auth.mjs';
import { readDailyAllowance } from './allowance.mjs';
import { runScheduledExport, logScheduledFailure } from '../accounts/scheduled.mjs';

const BASE = 'https://coarena.ai/api/v1';
const ALLOWED_MODELS = Object.freeze([
  'gpt-6-luna',
  'deepseek-v4-1-flash-1017',
  'gemini-3-8-flash'
]);
const DEFAULT_MODEL = 'gpt-6-luna';
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOKENS = 2000;
const ORIGINS = [
  'https://keen-mango-7h4k.here.now',
  'https://edgeos-ai.osamwonyi10.workers.dev',
  'http://127.0.0.1:8771',
  'http://localhost:8771',
  'http://127.0.0.1:8126',
  'http://localhost:8126',
  'http://127.0.0.1:8127',
  'http://localhost:8127'
];
const SYSTEM = 'You review a trading strategy thesis. Be concise. Name the main risks and what evidence would falsify it. Do not invent results or trades.';

class AiError extends Error {
  constructor(code, message, status = 502) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function corsHeaders(origin) {
  if (!origin) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin'
  };
}
function withCors(response, origin) {
  if (!origin) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(corsHeaders(origin))) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
function send(payload, status, origin) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...corsHeaders(origin) };
  return new Response(JSON.stringify(payload), { status, headers });
}

function getApiKey(env) {
  const raw = String(env.COARENA_API_KEY || '').trim();
  const match = raw.match(/coa_[a-f0-9]+/i);
  return match ? match[0] : raw;
}
async function call(env, path, init = {}) {
  const key = getApiKey(env);
  const response = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(init.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new AiError(body.error?.code || 'provider', body.error?.message || `Provider returned ${response.status}`, response.status === 404 ? 502 : response.status);
  }
  return body;
}

async function complete(env, { model, user, maxTokens }) {
  if (!ALLOWED_MODELS.includes(model)) throw new AiError('model-not-allowed', 'Model is not on the allowlist', 400);
  if (typeof user !== 'string' || !user.trim()) throw new AiError('invalid-input', 'Message is required', 400);
  if (user.length > MAX_MESSAGE_CHARS) throw new AiError('invalid-input', 'Message is too long', 413);
  const body = await call(env, '/chat/completions', {
    method: 'POST',
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }],
      max_tokens: Math.min(maxTokens, MAX_TOKENS)
    })
  });
  const choice = body.choices?.[0];
  const text = choice?.message?.content;
  if (typeof text !== 'string' || !text.trim()) {
    throw new AiError('empty-reply', choice?.finish_reason === 'length'
      ? 'AI reply used its output budget on reasoning before answering; try again or pick another model'
      : 'AI provider returned no text', 502);
  }
  return { model, text, truncated: choice.finish_reason === 'length', usage: body.usage ?? null };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);
    if (origin && !ORIGINS.includes(origin)) {
      return new Response(JSON.stringify({ error: 'origin', message: 'Origin not allowed' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
    }
    try {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: corsHeaders(origin) });
      }
      const accounts = await handleAccountsRequest(request, env);
      if (accounts) return withCors(accounts, origin);
      if (request.method === 'GET' && url.pathname === '/api/ai/health') {
        return send({ configured: Boolean(getApiKey(env)), models: ALLOWED_MODELS }, 200, origin);
      }
      if (request.method === 'GET' && url.pathname === '/api/ai/allowance') {
        const decision = await ownerGate(request, env);
        if (!decision.ok) return send({ error: decision.code, message: decision.message }, decision.status, origin);
        return send(await readDailyAllowance(env), 200, origin);
      }
      if (request.method === 'GET' && url.pathname === '/api/ai/models') {
        const body = await call(env, '/models');
        const listed = new Set((body.data || []).map(model => model.id));
        return send({ models: ALLOWED_MODELS.filter(id => listed.has(id)).map(id => ({ id })) }, 200, origin);
      }
      if (request.method === 'POST' && url.pathname === '/api/ai/thesis') {
        const body = await request.json().catch(() => ({}));
        const hypothesis = String(body.hypothesis || '').trim();
        const regime = String(body.regime || '').trim();
        if (!hypothesis || !regime) throw new AiError('invalid-input', 'Hypothesis and regime are both required', 400);
        const requested = typeof body.model === 'string' ? body.model.trim() : '';
        const result = await complete(env, {
          model: requested || DEFAULT_MODEL,
          user: `Hypothesis: ${hypothesis}\nRegime assumption: ${regime}`,
          maxTokens: 1200
        });
        return send(result, 200, origin);
      }
      return send({ error: 'not-found', message: 'Unknown route' }, 404, origin);
    } catch (error) {
      if (error instanceof AiError) return send({ error: error.code, message: error.message }, error.status, origin);
      return send({ error: 'internal', message: 'Unexpected AI service error' }, 500, origin);
    }
  }
};
// ponytail: origin check only guards browsers; non-browser callers can spend Coarena credit.
// Add a Cloudflare WAF rate-limit rule on /api/ai/* once the endpoint is public.

/* Cron entry point. Unarmed unless the deployment explicitly sets ACCOUNTS_SYNC_ENABLED=true.
   Failures are reduced to a code before logging; credentials and provider text never log. */
export async function scheduled(event, env, ctx, deps = {}) {
  if (env?.ACCOUNTS_SYNC_ENABLED !== 'true') return;
  try {
    return await runScheduledExport({ ...deps, env });
  } catch (error) {
    logScheduledFailure(deps.logger ?? console, error);
  }
}
