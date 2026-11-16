import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../services/ai/worker.mjs';

const env = { COARENA_API_KEY: 'coa_test0000' };
const origin = 'https://keen-mango-7h4k.here.now';

function stubFetch(sent) {
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    sent.push(JSON.parse(init.body));
    return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'ok' } }] }) };
  };
  return () => { globalThis.fetch = original; };
}

const post = (body) => new Request('https://edgeos-ai.example/api/ai/thesis', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: origin },
  body: JSON.stringify(body)
});

test('empty model from an outdated client falls back to the default free model', async () => {
  const sent = [];
  const restore = stubFetch(sent);
  try {
    const response = await worker.fetch(post({ hypothesis: 'h', regime: 'r', model: '' }), env);
    assert.equal(response.status, 200);
    assert.equal(sent[0].model, 'gpt-6-luna');
  } finally { restore(); }
});

test('an unknown model is rejected without calling the provider', async () => {
  const sent = [];
  const restore = stubFetch(sent);
  try {
    const response = await worker.fetch(post({ hypothesis: 'h', regime: 'r', model: 'claude-sonnet-5-5' }), env);
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'model-not-allowed');
    assert.equal(sent.length, 0);
  } finally { restore(); }
});
