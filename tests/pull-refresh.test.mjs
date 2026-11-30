import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const install = app.match(/\(function installPullToRefresh\(\) \{[\s\S]+?\n  \}\)\(\);/)?.[0];
assert(install, 'The real app gesture installer is the subject under test');

function scenario() {
  const listeners = new Map(), classes = new Set(), timers = new Map(), frames = [];
  const scroller = { scrollTop: 0, addEventListener: (type, f) => listeners.set(type, f) };
  const indicator = { hidden: true, classList: {
    add: (...names) => names.forEach(n => classes.add(n)), remove: (...names) => names.forEach(n => classes.delete(n)),
    contains: n => classes.has(n), toggle: (n, on) => on ? classes.add(n) : classes.delete(n)
  }};
  const label = { textContent: '' }, state = { modal: false, reloads: 0, blocked: 0 };
  let serial = 0;
  class Element {
    constructor(kind = '') { this.kind = kind; this.parentElement = scroller; this.scrollTop = 0; this.scrollHeight = 0; this.clientHeight = 0; this.overflowY = 'visible'; }
    closest(selector) { return this.kind && selector.split(',').some(s => s.trim().startsWith(this.kind)) ? this : null; }
  }
  const root = new Element(), sheet = new Element('dialog');
  vm.runInNewContext(install, {
    MOBILE: true, Element, getComputedStyle: node => ({ overflowY: node.overflowY }), document: { querySelector: () => state.modal ? sheet : null },
    $: key => ({ '.canvas': scroller, '#pull-refresh': indicator, '#pull-refresh-text': label }[key]),
    location: { reload: () => state.reloads++ }, requestAnimationFrame: f => frames.push(f),
    setTimeout: f => { timers.set(++serial, f); return serial; }, clearTimeout: id => timers.delete(id)
  });
  const fire = (type, y = 80, { target = root, fingers = ['touchend', 'touchcancel'].includes(type) ? 0 : 1 } = {}) => {
    const point = { clientX: 100, clientY: y, identifier: 9 };
    listeners.get(type)({ target, touches: Array(fingers).fill(point), changedTouches: [point], cancelable: true, preventDefault: () => state.blocked++ });
    frames.splice(0).forEach(f => f());
  };
  const flush = () => { for (const [id, f] of timers) { timers.delete(id); f(); } };
  const pane = new Element(); pane.scrollHeight = 1200; pane.clientHeight = 400; pane.overflowY = 'auto';
  const text = new Element(); text.parentElement = pane;
  return { scroller, indicator, label, state, classes, sheet, pane, text, fire, flush };
}

test('a reading pane at its top reveals refresh from its text, not just the page margins', () => {
  const s = scenario();
  s.fire('touchstart', 80, { target: s.text });
  s.fire('touchmove', 220, { target: s.text });
  assert.equal(s.label.textContent, 'Release to refresh');
  assert(s.classes.has('is-ready'));
  s.fire('touchend', 220, { target: s.text }); s.flush();
  assert.equal(s.state.reloads, 1);
});

test('a gesture starting inside a scrolled pane cannot arm when that pane later reaches its top', () => {
  const s = scenario(); s.pane.scrollTop = 50;
  s.fire('touchstart', 80, { target: s.text }); s.pane.scrollTop = 0;
  s.fire('touchmove', 220, { target: s.text }); s.fire('touchend', 220, { target: s.text }); s.flush();
  assert.equal(s.state.reloads, 0); assert.equal(s.state.blocked, 0);
});

test('a nested pane moving away from its top disarms an already visible refresh hint', () => {
  const s = scenario(); s.fire('touchstart', 80, { target: s.text }); s.fire('touchmove', 220, { target: s.text });
  assert(s.classes.has('is-ready')); s.pane.scrollTop = 8; s.fire('scroll', 220, { target: s.pane });
  s.fire('touchend', 220, { target: s.text }); s.flush(); assert.equal(s.state.reloads, 0);
});

test('scrolling or reversing inside the open Integrations dialog never arms the page refresh', () => {
  const s = scenario(); s.state.modal = true;
  s.fire('touchstart', 110, { target: s.sheet });
  s.fire('touchmove', 240, { target: s.sheet });
  assert.equal(s.state.blocked, 0, 'native dialog scrolling is not prevented');
  assert.equal(s.classes.has('is-ready'), false);
  s.fire('touchend', 240, { target: s.sheet }); s.flush();
  assert.equal(s.state.reloads, 0);
});

test('a dialog that opens during an armed pull cancels the page reload', () => {
  const s = scenario(); s.fire('touchstart'); s.fire('touchmove', 220);
  assert(s.classes.has('is-ready')); s.state.modal = true;
  s.fire('touchend', 220); s.flush();
  assert.equal(s.state.reloads, 0);
  assert.equal(s.indicator.hidden, true);
});

test('opening a dialog after finger-up but before the reload timer suppresses the reload', () => {
  const s = scenario(); s.fire('touchstart'); s.fire('touchmove', 220); s.fire('touchend', 220);
  s.state.modal = true; s.flush();
  assert.equal(s.state.reloads, 0);
  assert.equal(s.indicator.hidden, true);
});

test('second touch cancels a pending pull instead of letting the first finger release refresh', () => {
  const s = scenario(); s.fire('touchstart'); s.fire('touchmove', 220);
  s.fire('touchstart', 220, { fingers: 2 }); s.fire('touchend', 220, { fingers: 1 }); s.flush();
  assert.equal(s.state.reloads, 0);
  assert.equal(s.indicator.hidden, true);
});

test('a genuine single-finger pull from the main page top refreshes once; mid-page and cancel do not', () => {
  const s = scenario(); s.scroller.scrollTop = 10;
  s.fire('touchstart'); s.fire('touchmove', 220); s.fire('touchend', 220); s.flush();
  assert.equal(s.state.reloads, 0);
  s.scroller.scrollTop = 0;
  s.fire('touchstart'); s.fire('touchmove', 220); s.fire('touchcancel'); s.flush();
  assert.equal(s.state.reloads, 0); assert(s.indicator.hidden);
  s.fire('touchstart'); s.fire('touchmove', 220);
  assert.equal(s.label.textContent, 'Release to refresh');
  s.fire('touchend', 220); s.flush(); assert.equal(s.state.reloads, 1);
});
