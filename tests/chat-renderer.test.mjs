import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { performance } from 'node:perf_hooks';
import test from 'node:test';

const source = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const renderer = source.slice(source.indexOf('  function renderChatBody('), source.indexOf('  function appendChatMessage('));
function node(tag = '#text', text = '') {
  return {
    tag, children: [], value: text,
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = children; this.value = ''; },
    set textContent(value) { this.value = value; this.children = []; },
    get textContent() { return this.value + this.children.map(child => child.textContent).join(''); }
  };
}
const document = { createElement: node, createTextNode: text => node('#text', text), createDocumentFragment: () => node('#fragment') };
const render = vm.runInNewContext(renderer + '\nrenderChatBody', { document, URL });
function all(root) { return [root, ...root.children.flatMap(all)]; }

test('assistant Markdown uses safe nodes and preserves unsafe HTML as text', () => {
  const body = node('div');
  render(body, { role: 'assistant', text: '**Evidence** and *uncertainty*\n\n- First\n- Second\n\n```html\n<script>throw 1</script>\n```\n\n[Safe](https://example.com) [Unsafe](javascript:alert(1)) <img src=x onerror=alert(1)>' });
  const nodes = all(body);
  for (const tag of ['strong', 'em', 'ul', 'li', 'pre', 'code', 'a']) assert(nodes.some(x => x.tag === tag), tag);
  assert.equal(nodes.filter(x => x.tag === 'a').length, 1);
  assert.equal(nodes.find(x => x.tag === 'a').href, 'https://example.com');
  assert(!nodes.some(x => ['script', 'img'].includes(x.tag)));
  assert(body.textContent.includes('<script>throw 1</script>'));
  assert(body.textContent.includes('javascript:alert(1)'));
});

test('64k malformed link delimiters cannot lock the renderer', () => {
  const text = '['.repeat(64000), body = node('div');
  const start = performance.now();
  render(body, { role: 'assistant', text });
  const elapsed = performance.now() - start;
  assert.equal(body.textContent, text, 'malformed text is never dropped');
  assert(elapsed < 250, `malformed input rendered in ${elapsed.toFixed(1)}ms; expected <250ms`);
});

test('user text and oversized replies remain exact plain text', () => {
  for (const message of [{ role: 'user', text: '**not formatted**' }, { role: 'assistant', text: '*'.repeat(64001) }]) {
    const body = node('div'); render(body, message);
    assert.equal(body.textContent, message.text); assert.equal(body.children.length, 0);
  }
});
