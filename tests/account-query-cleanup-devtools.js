/* Legacy opening-balance query must never leak into hash routes. */
async () => {
  const wait = async (predicate, label) => { const until = performance.now() + 5000; while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await new Promise(resolve => requestAnimationFrame(resolve)); } };
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  assert(location.search === '', 'Boot removes a legacy balance query before first paint completes');
  history.replaceState(null, '', '/?utm_source=test&amount=100000&currency=USD&effective_date=2026-11-24&keep=1#overview');
  location.hash = '#strategy-library';
  await wait(() => location.hash === '#strategy-library' && !location.search.includes('amount='), 'route cleanup');
  assert(location.search === '?utm_source=test&keep=1', 'Route cleanup preserves unrelated analytics parameters');
  history.replaceState(null, '', '/?amount=5&currency=EUR&effective_date=2026-01-01#strategy-library');
  location.hash = '#overview';
  await wait(() => location.hash === '#overview' && location.search === '', 'empty cleanup');
  assert(location.search === '' && location.hash === '#overview', 'Only the three legacy keys are removed');
  return {passed:true,clean:location.search,hash:location.hash};
}
