/* Composer geometry: a permanent 2px accent frame sits flush to the field; focus adds a quiet outer glow only. */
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
  for (let attempt = 0; attempt < 10 && !composer.matches(':focus-within'); attempt += 1) {
    textarea.focus();
    await frame();
  }
  assert(composer.matches(':focus-within'), 'The composer accepts focus before measuring its frame');
  const field = getComputedStyle(composer), input = getComputedStyle(textarea);
  const probe = document.createElement('span');
  probe.style.color = 'var(--accent)';
  document.body.append(probe);
  const accent = getComputedStyle(probe).color;
  probe.remove();
  assert(input.outlineStyle === 'none', 'The inner textarea has no separate focus rectangle');
  assert(field.borderStyle === 'solid' && parseFloat(field.borderWidth) === 2, 'The composer keeps a permanent 2px frame');
  assert(field.borderColor === accent, 'The composer frame follows the site accent');
  const accentTriplet = accent.slice(accent.indexOf('(') + 1, -1);
  assert(field.boxShadow.includes(accentTriplet), 'Focus adds the accent glow outside the frame');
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
  textarea.blur();
  await frame();
  const resting = getComputedStyle(composer);
  assert(resting.outlineStyle === 'none', 'No separate outline is drawn outside the accent frame');
  assert(resting.borderColor === accent && parseFloat(resting.borderWidth) === 2, 'The resting composer keeps the permanent accent frame');
  assert(!resting.boxShadow.includes(accentTriplet), 'The accent glow appears only while the composer holds focus');
  textarea.focus();
  await frame();
  const theme = document.documentElement.dataset.theme;
  $('#theme-options [data-theme-val="' + (theme === 'dark' ? 'light' : 'dark') + '"]').click();
  await frame(); await frame();
  const switched = getComputedStyle(composer);
  const switchedAccent = (() => { const p = document.createElement('span'); p.style.color = 'var(--accent)'; document.body.append(p); const value = getComputedStyle(p).color; p.remove(); return value; })();
  assert(switched.borderColor === switchedAccent && parseFloat(switched.borderWidth) === 2, 'The accent frame survives a live theme change');
  $('#theme-options [data-theme-val="' + theme + '"]').click();
  return { passed: true, viewport: innerWidth + 'x' + innerHeight, theme, fieldWidth: Math.round(box.width), fieldHeight: Math.round(box.height), radius: parseFloat(field.borderRadius), padding: parseFloat(field.paddingTop), textareaHeight: Math.round(text.height), send: Math.round(sendButton.width), accentRing: switchedAccent };
}