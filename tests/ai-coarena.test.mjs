import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoarena, ALLOWED_MODELS, AiError } from '../services/ai/coarena.mjs';

const KEY = 'TEST-ONLY-KEY-123';
const json = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

test('fails closed without a key', () => {
  assert.throws(() => createCoarena({ apiKey: '' }), error => error.code === 'not-configured' && error.status === 503);
});

test('allowlist is exactly the five user-approved models', () => {
  assert.deepEqual([...ALLOWED_MODELS], [
    'claude-sonnet-5-5', 'claude-haiku-5-5', 'deepseek-v4-1-flash-1017', 'gemini-3-8-flash', 'glm-5-3-flash'
  ]);
});

test('models() returns only allowlisted ids that Coarena lists', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(200, { data: [
    { id: 'claude-haiku-5-5' }, { id: 'grok-4-7' }, { id: 'glm-5-3-flash' }
  ] }) });
  assert.deepEqual(await client.models(), [{ id: 'claude-haiku-5-5' }, { id: 'glm-5-3-flash' }]);
});

test('complete() refuses a model outside the allowlist without calling the provider', async () => {
  let called = false;
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => { called = true; return json(200, {}); } });
  await assert.rejects(() => client.complete({ model: 'grok-4-7', user: 'hi' }), error => error.code === 'model-not-allowed');
  assert.equal(called, false);
});

test('complete() rejects empty and oversized messages', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(200, {}) });
  await assert.rejects(() => client.complete({ model: 'glm-5-3-flash', user: '   ' }), error => error.code === 'invalid-input');
  await assert.rejects(() => client.complete({ model: 'glm-5-3-flash', user: 'x'.repeat(4001) }), error => error.code === 'invalid-input' && error.status === 413);
});

test('an empty reply that ran out of budget is reported, not returned as success', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(200, { choices: [{ finish_reason: 'length', message: { content: '' } }] }) });
  await assert.rejects(() => client.complete({ model: 'claude-haiku-5-5', user: 'hi' }), error => error.code === 'empty-reply' && /budget/.test(error.message));
});

test('partial text from a length-limited reply is kept and flagged truncated', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(200, { choices: [{ finish_reason: 'length', message: { content: 'Partial risks' } }] }) });
  const result = await client.complete({ model: 'claude-haiku-5-5', user: 'hi' });
  assert.equal(result.text, 'Partial risks');
  assert.equal(result.truncated, true);
});

test('complete() returns text and caps max_tokens', async () => {
  let sent;
  const client = createCoarena({ apiKey: KEY, fetchImpl: async (url, init) => {
    sent = JSON.parse(init.body);
    return json(200, { choices: [{ message: { content: 'OK' } }], usage: { total_tokens: 3 } });
  } });
  const result = await client.complete({ model: 'claude-haiku-5-5', user: 'hi', maxTokens: 99999 });
  assert.equal(result.text, 'OK');
  assert.equal(sent.max_tokens, 2000);
  assert.equal(sent.model, 'claude-haiku-5-5');
});

test('an expired or rejected key gives a renewal message, not a crash', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(401, { error: { message: 'expired' } }) });
  await assert.rejects(() => client.models(), error => error.code === 'auth' && /renewal/.test(error.message));
});

test('provider errors never echo the key', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => json(500, { error: { message: `bad ${KEY}` } }) });
  await assert.rejects(() => client.models(), error => error instanceof AiError && !error.message.includes(KEY));
});

test('network failure maps to provider-unavailable and does not leak the key', async () => {
  const client = createCoarena({ apiKey: KEY, fetchImpl: async () => { throw new Error('ECONNRESET ' + KEY); } });
  await assert.rejects(() => client.models(), error => error.code === 'provider-unavailable' && !error.message.includes(KEY));
});

test('redirects are refused', async () => {
  let init;
  const client = createCoarena({ apiKey: KEY, fetchImpl: async (url, options) => { init = options; return json(200, { data: [] }); } });
  await client.models();
  assert.equal(init.redirect, 'error');
});
