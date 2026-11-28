/* Pull-to-refresh arms only from the extreme top; a bottom-start gesture never becomes a refresh. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 5000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const scroller = $('.canvas'), indicator = $('#pull-refresh'), label = $('#pull-refresh-text');
  assert(scroller && indicator && label, 'Pull-to-refresh elements exist');
  assert(getComputedStyle(scroller).overscrollBehaviorY === 'contain', 'The content scroller contains native overscroll instead of chaining to browser refresh');
  const touch = (type, y) => {
    const point = new Touch({ identifier: 1, target: scroller, clientX: 195, clientY: y, pageX: 195, pageY: y, screenX: 195, screenY: y, radiusX: 2, radiusY: 2, force: 1 });
    const active = type === 'touchend' || type === 'touchcancel' ? [] : [point];
    scroller.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, touches: active, targetTouches: active, changedTouches: [point] }));
  };
  await wait(() => scroller.scrollHeight > scroller.clientHeight + 100, 'scrollable page');
  scroller.scrollTop = scroller.scrollHeight;
  await wait(() => scroller.scrollTop > 0, 'Fixture starts at the bottom');
  touch('touchstart', 700); touch('touchmove', 200); touch('touchend', 200);
  await frame();
  assert(indicator.hidden && !indicator.classList.contains('is-visible'), 'A gesture that begins at the bottom never arms refresh');
  scroller.scrollTop = 0;
  await frame();
  touch('touchstart', 300); touch('touchmove', 450);
  await wait(() => !indicator.hidden && indicator.classList.contains('is-visible'), 'top pull reveals indicator');
  assert(/Release to refresh/.test(label.textContent), 'A full pull reaches the release threshold');
  touch('touchcancel', 450);
  await new Promise(resolve => setTimeout(resolve, 250));
  assert(indicator.hidden && !indicator.classList.contains('is-visible'), 'Cancelling the pull hides the indicator');
  touch('touchstart', 300); touch('touchmove', 200);
  await frame();
  assert(indicator.hidden && !indicator.classList.contains('is-visible'), 'An upward gesture at the top never arms refresh');
  touch('touchcancel', 200);
  return { passed: true, viewport: innerWidth + 'x' + innerHeight, overscroll: getComputedStyle(scroller).overscrollBehaviorY };
}