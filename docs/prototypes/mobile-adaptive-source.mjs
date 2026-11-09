// Private fixture composition; the live app remains the only navigation/gesture owner.
export function presentation(signals) {
  return signals.mobile === true || /Android|iPhone|iPad|iPod/.test(signals.ua)
    || (signals.platform === 'MacIntel' && signals.touchPoints > 1) ? 'mobile' : 'desktop';
}
export function compose(source, mobile) {
  const detector = 'const MOBILE = navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod/.test(navigator.userAgent)\n    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);';
  if (source.split(detector).length !== 2 || source.split('edgeos:').length !== 9) throw new Error('Review source changed; refresh the fixture adapter.');
  return source.replace(detector, `const MOBILE = ${mobile}; const REVIEW_SCREEN_MIN = Math.min(innerWidth, innerHeight);`)
    .replace('Math.min(screen.width || innerWidth, screen.height || innerHeight)', 'REVIEW_SCREEN_MIN')
    .replaceAll('edgeos:', 'edgeos:mobile-review:');
}
