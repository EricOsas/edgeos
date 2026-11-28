/* Composer focus geometry: the outer field keeps one quiet ring; the inner textarea has no blue rectangle. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const go = section => {
    if (document.documentElement.dataset.navigation === 'phone' && !$('.shell').classList.contains('rail-open')) $('#phone-more').click();
    $('.rail-link[data-section="' + section + '"]').click();
  };
  go('builder');
  await wait(() => $('#builder').style.display !== 'none' && $('#ai-form'), 'builder composer');
  const initialGreeting = $('.chat-greeting').textContent;
  const bank = Object.values(CHAT_GREETINGS).flat();
  assert(bank.length === 100 && new Set(bank).size === 100, 'Builder has 100 distinct purposeful greetings');
  go('builder'); go('overview'); go('builder');
  assert($('.chat-greeting').textContent === initialGreeting, 'Repeat navigation and re-entry must preserve the welcome');
  $('#chat-tools').click();
  assert($('#chat-tools-panel').open, 'Chat tools open independently of model selection');
  $('#chat-new-btn').click();
  assert(!$('#chat-tools-panel').open && $('.chat-greeting').textContent !== initialGreeting, 'Only explicit New chat selects a fresh greeting');
  const composer = $('#ai-form'), textarea = $('#ai-input');
  textarea.disabled = false;
  textarea.focus();
  await frame();
  const field = getComputedStyle(composer), input = getComputedStyle(textarea);
  assert(input.outlineStyle === 'none', 'The inner textarea has no blue focus rectangle');
  assert(field.outlineStyle === 'solid' && parseFloat(field.outlineWidth) >= 2, 'The composer keeps one visible neutral focus ring');
  const focusPaint = [field.outlineColor, field.borderColor, field.boxShadow].join(' ');
  assert(!/rgb\(37,\s*99,\s*235\)|#(?:2563eb|aac2ee)/i.test(focusPaint), 'No blue focus halo remains around or inside the composer');
  const box = composer.getBoundingClientRect(), text = textarea.getBoundingClientRect();
  const actions = $('.chat-actions').getBoundingClientRect(), send = $('.chat-send').getBoundingClientRect();
  const sendButton = $('#ai-run-btn').getBoundingClientRect();
  assert(box.left >= 0 && box.right <= innerWidth + .5 && box.width >= Math.min(280, innerWidth - 32), 'Composer stays contained and usable at this viewport');
  assert(innerWidth <= 340 ? box.height >= 80 && box.height <= 124 : box.height >= 76 && box.height <= 86, 'Composer stays compact and may wrap at the narrowest viewport');
  if (document.documentElement.dataset.navigation === 'phone') assert(box.bottom >= $('.canvas').getBoundingClientRect().bottom - 54, 'Phone composer docks near the bottom of the content area');
  assert(parseFloat(field.borderRadius) === 14 && parseFloat(field.paddingTop) === 8, 'Composer uses the requested 14px radius and 8px padding');
  assert(text.height <= 24, 'Composer starts as a one-line input');
  assert(Math.round(sendButton.width) === 28 && Math.round(sendButton.height) === 28, 'Send control is 28x28');
  textarea.value = "First line\nSecond line\nThird line";
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  await frame();
  assert(textarea.getBoundingClientRect().height > 24, 'The one-line input expands as the thesis grows');
  textarea.value = "";
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  await frame();
  assert(textarea.getBoundingClientRect().height <= 24, 'The input returns to one line after clearing');
  assert(text.left >= box.left && text.right <= box.right && text.bottom <= actions.top + .5, 'Textarea fills the field above the action row');
  assert(send.right <= box.right + .5 && actions.bottom <= box.bottom + .5, 'Send controls stay inside the composer at this viewport');
  const before = field.boxShadow;
  textarea.blur();
  await frame();
  assert(getComputedStyle(composer).outlineStyle === 'none', 'The neutral ring appears only while the composer holds focus');
  assert(before !== 'none', 'The resting composer retains its subtle boundary ring');
  textarea.focus();
  await frame();
  const theme = document.documentElement.dataset.theme;
  $('#theme-options [data-theme-val="' + (theme === 'dark' ? 'light' : 'dark') + '"]').click();
  await frame(); await frame();
  const switched = getComputedStyle(composer);
  assert(switched.outlineStyle === 'solid' && switched.outlineWidth !== '0px', 'Focus ring survives a live theme change in the other theme');
  $('#theme-options [data-theme-val="' + theme + '"]').click();
  return { passed: true, viewport: innerWidth + 'x' + innerHeight, theme, fieldWidth: Math.round(box.width), fieldHeight: Math.round(box.height), radius: parseFloat(field.borderRadius), padding: parseFloat(field.paddingTop), textareaHeight: Math.round(text.height), send: Math.round(sendButton.width), neutralRing: switched.outlineColor };
}