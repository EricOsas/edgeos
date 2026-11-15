// Coarena Model API client. Key comes from the caller; never logged, never echoed in errors.
export const BASE = 'https://coarena.ai/api/v1';
// Free Coarena tier only. Paid models return 402 payment_required.
export const ALLOWED_MODELS = Object.freeze([
  'gpt-6-luna',
  'deepseek-v4-1-flash-1017',
  'gemini-3-8-flash'
]);
const MAX_MESSAGE_CHARS = 4000;
const MAX_TOKENS = 2000;

export class AiError extends Error {
  constructor(code, message, status = 502) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function createCoarena({ apiKey, fetchImpl = globalThis.fetch, timeoutMs = 60000 } = {}) {
  if (!apiKey) throw new AiError('not-configured', 'AI service is not configured', 503);

  const redact = text => String(text || '').split(apiKey).join('[redacted]');

  async function call(path, init = {}) {
    let response;
    try {
      response = await fetchImpl(BASE + path, {
        ...init,
        redirect: 'error',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json', ...init.headers }
      });
    } catch {
      throw new AiError('provider-unavailable', 'AI provider is unreachable', 502);
    }
    let body;
    try { body = await response.json(); } catch { body = null; }
    if (response.status === 401 || response.status === 403) {
      throw new AiError('auth', 'AI key rejected; it may have expired and need renewal', 401);
    }
    if (response.status === 429) throw new AiError('rate-limit', 'AI provider rate limit reached; try again later', 429);
    if (!response.ok) {
      const message = redact(body?.error?.message || `provider HTTP ${response.status}`).slice(0, 160);
      throw new AiError('provider-error', message, 502);
    }
    if (!body || typeof body !== 'object') throw new AiError('invalid-response', 'AI provider returned an invalid response', 502);
    return body;
  }

  return {
    async models() {
      const body = await call('/models');
      const listed = new Set((body.data || []).map(model => model.id));
      return ALLOWED_MODELS.filter(id => listed.has(id)).map(id => ({ id }));
    },
    async complete({ model, system, user, maxTokens = 300 }) {
      if (!ALLOWED_MODELS.includes(model)) throw new AiError('model-not-allowed', 'Model is not on the allowlist', 400);
      if (typeof user !== 'string' || !user.trim()) throw new AiError('invalid-input', 'Message is required', 400);
      if (user.length > MAX_MESSAGE_CHARS) throw new AiError('invalid-input', 'Message is too long', 413);
      const messages = [];
      if (system) messages.push({ role: 'system', content: String(system).slice(0, 1000) });
      messages.push({ role: 'user', content: user });
      const body = await call('/chat/completions', {
        method: 'POST',
        body: JSON.stringify({ model, messages, max_tokens: Math.min(maxTokens, MAX_TOKENS) })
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
  };
}
