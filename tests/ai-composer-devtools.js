/* Builder: shared EdgeOS surfaces, neutral focus, distinct inset, safe replies and floating dock. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error('Timed out: ' + label); await frame(); }
    await frame();
  };
  const untilReady = async () => {
    const until = performance.now() + 15000;
    while (document.readyState !== 'complete' || !$('#builder')) {
      if (performance.now() > until) throw Error('Timed out: document did not finish parsing');
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
  const go = section => {
    if (document.documentElement.dataset.navigation === 'phone' && !$('.shell').classList.contains('rail-open')) $('#phone-more').click();
    $('.rail-link[data-section="' + section + '"]').click();
  };
  const tokenColor = (name, root) => {
    const probe = document.createElement('span');
    probe.style.color = 'var(' + name + ')';
    (root || document.body).append(probe);
    const value = getComputedStyle(probe).color;
    probe.remove();
    return value;
  };
  await untilReady();
  for (const section of ['overview', 'strategy-library', 'builder', 'portfolio', 'research', 'accounts', 'settings']) {
    go(section);
    await frame(); await frame(); await frame();
    const page = $('.canvas').getBoundingClientRect(), content = $('#' + section).getBoundingClientRect();
    assert(Math.abs((page.left + page.right - content.left - content.right) / 2) <= 1,
      section + ': native scrollbar does not shift the page centerline');
    assert($('.canvas').scrollWidth <= $('.canvas').clientWidth + 1,
      section + ': scrollbar compensation does not create horizontal overflow');
  }
  go('builder');
  await wait(() => $('#builder').style.display !== 'none' && $('#ai-form'), 'builder composer');
  assert($('#chat-shell') && $('#chat-history-list') && $('#chat-side'), 'Builder exposes its history rail');
  assert(document.documentElement.scrollWidth <= innerWidth + 1, 'Builder does not create horizontal page overflow');
  assert($('#chat').scrollWidth <= $('#chat').clientWidth + 1, 'Builder reading column never widens its container');
  assert(!$('#chat-tools') && !$('#chat-tools-panel'), 'New chat is not hidden inside a chat-options/attachments popup');
  const phone = document.documentElement.dataset.navigation === 'phone';
  const compact = innerWidth <= 900;
  const newControl = compact ? $('#chat-new-mobile') : $('#chat-new-btn');
  assert(newControl && newControl.offsetWidth > 0 && newControl.offsetHeight > 0, 'A visible New chat control sits outside the options menu');
  const initialGreeting = $('.chat-greeting').textContent;
  const bank = Object.values(CHAT_GREETINGS).flat();
  assert(bank.length === 100 && new Set(bank).size === 100, 'Builder has 100 distinct purposeful greetings');
  go('builder'); go('overview'); go('builder');
  assert($('.chat-greeting').textContent === initialGreeting, 'Repeat navigation and re-entry preserve the welcome');
  newControl.click();
  await frame();
  assert($('.chat-greeting').textContent !== initialGreeting, 'Only explicit New chat selects a fresh greeting');
  assert(!$('#chat').classList.contains('started'), 'New chat returns the composer to its unstarted state');
  const composer = $('#ai-form'), textarea = $('#ai-input'), shell = $('#chat-shell');
  assert(getComputedStyle(compact ? $('.chat-main') : shell).backgroundColor === tokenColor('--ground'), 'Builder uses the shared EdgeOS ground, not a separate warm palette');
  assert(!$('#ai-form').contains($('#ai-note')), 'Advisory and error feedback sits outside the composer control row');
  assert(parseFloat(getComputedStyle(composer).borderWidth) === 1, 'The composer uses a single quiet 1px frame');
  textarea.blur();
  await frame();
  $('#chat').classList.add('started');
  await frame();
  const startedBorder = getComputedStyle(composer).borderColor;
  assert(startedBorder === tokenColor('--builder-rule-strong', shell), 'A started chat uses the stronger navigation-line frame');
  $('#chat').classList.remove('started');
  await frame();
  textarea.disabled = false;
  $('#ai-run-btn').disabled = false;
  await new Promise(resolve => setTimeout(resolve, 220));
  /* Pointer entry must not inherit text-input :focus-visible heuristics. */
  const restingBorder = getComputedStyle(composer).borderColor;
  document.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
  textarea.focus();
  await frame();
  assert(getComputedStyle(composer).borderColor === restingBorder, 'Touch focus leaves the composer boundary unchanged');
  assert(getComputedStyle(textarea).outlineStyle === 'none', 'Touch focus does not outline the inner textarea');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  for (let attempt = 0; attempt < 10 && !composer.matches(':focus-within'); attempt += 1) {
    textarea.focus();
    await frame();
  }
  assert(composer.matches(':focus-within'), 'The composer accepts focus before measuring its frame');
  await new Promise(resolve => setTimeout(resolve, 220));
  const idleBorder = getComputedStyle(composer).borderColor;
  assert(idleBorder === tokenColor('--muted'), 'Focus uses a visible neutral composer boundary');
  assert(idleBorder !== startedBorder, 'Unstarted and started frames remain visibly distinct');
  const field = getComputedStyle(composer), input = getComputedStyle(textarea);
  const accent = tokenColor('--accent');
  assert(input.outlineStyle === 'none', 'The inner textarea has no separate focus rectangle');
  assert(field.borderStyle === 'solid' && parseFloat(field.borderWidth) === 1, 'The composer keeps a permanent quiet frame');
  assert(field.boxShadow === 'none', 'Focus adds no box-shadow halo');
  const ring = getComputedStyle(composer, '::before');
  assert(ring.borderStyle === 'solid' && parseFloat(ring.borderTopWidth) === 1, 'A one-pixel hairline sits inside the fixed frame');
  assert(parseFloat(ring.top) === 3 && parseFloat(ring.left) === 3 && parseFloat(ring.borderRadius) === 11, 'The inner hairline follows the outer boundary at a tighter 3px inset');
  assert(parseFloat(ring.opacity) >= .49 && parseFloat(ring.opacity) <= .51, 'The hairline starts at about half the outer ring opacity');
  const box = composer.getBoundingClientRect(), text = textarea.getBoundingClientRect();
  const actions = $('.chat-actions').getBoundingClientRect(), send = $('.chat-send').getBoundingClientRect();
  const sendButton = $('#ai-run-btn').getBoundingClientRect();
  assert(box.left >= 0 && box.right <= innerWidth + .5 && box.width >= Math.min(240, innerWidth - 64), 'Composer stays contained and usable at this viewport');
  const readingFrame = $('#chat').getBoundingClientRect();
  assert(Math.abs((box.left + box.right - readingFrame.left - readingFrame.right) / 2) <= 1, 'Native scrollbar never shifts the composer centerline');
  assert(innerWidth <= 340 ? box.height >= 80 && box.height <= 124 : box.height >= 76 && box.height <= 86, 'Composer stays compact and may wrap at the narrowest viewport');
  if (phone) {
    const navGap = $('.phone-nav').getBoundingClientRect().top - $('.chat-dock').getBoundingClientRect().bottom;
    assert(navGap >= 6 && navGap <= 10, 'Phone composer leaves one quiet 8px gap above the bottom navigation');
  }
  assert(parseFloat(field.borderRadius) === 14 && parseFloat(field.paddingTop) === 8, 'Composer uses the approved 14px radius and 8px padding');
  assert(text.height <= 24, 'Composer starts as a one-line input');
  assert(Math.round(sendButton.width) === 28 && Math.round(sendButton.height) === 28, 'Send control is 28x28');
  const sendStyle = getComputedStyle($('#ai-run-btn'));
  assert(sendStyle.color === accent, 'Send icon follows the site accent');
  assert(sendStyle.backgroundColor !== accent, 'Send is a quiet accent surface, not a brighter solid fill');
  await new Promise(resolve => setTimeout(resolve, 220));
  $('#chat').classList.add('started');
  await new Promise(resolve => setTimeout(resolve, 220));
  const inSessionRing = parseFloat(getComputedStyle(composer, '::before').opacity);
  assert(inSessionRing > 0 && inSessionRing < .25, 'Inside a session the inset hairline dims below a quarter of the outer ring');
  const sessionBox = composer.getBoundingClientRect();
  assert(Math.abs(sessionBox.width - box.width) <= 1 && Math.abs(sessionBox.left - box.left) <= 1, 'New-chat and in-session composers share the same page margins');
  const frameInset = parseFloat(getComputedStyle($('#chat')).getPropertyValue('--chat-frame-inset'));
  assert(Math.abs((readingFrame.width - box.width) / 2 - frameInset) <= 1, 'Composer width is inset by the shared frame margin, not the viewport');
  assert(getComputedStyle(composer).borderColor === tokenColor('--muted'), 'The outer focus boundary stays neutral in a session');
  $('#chat').classList.remove('started');
  await new Promise(resolve => setTimeout(resolve, 220));
  textarea.value = "First line\nSecond line\nThird line";
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  await frame();
  await new Promise(resolve => setTimeout(resolve, 80));
  assert(textarea.getBoundingClientRect().height > 24, 'The one-line input expands as the thesis grows');
  const expandedComposer = $('.chat-dock').getBoundingClientRect().height;
  const reservedHeight = parseFloat(getComputedStyle($('#chat')).getPropertyValue('--chat-composer-height'));
  assert(reservedHeight >= expandedComposer - 1 && reservedHeight <= expandedComposer + 1, 'The transcript reserves the live height of an expanded composer');
  textarea.value = "";
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  await frame();
  await new Promise(resolve => setTimeout(resolve, 80));
  assert(textarea.getBoundingClientRect().height <= 24, 'The input returns to one line after clearing');
  assert(parseFloat(getComputedStyle($('#chat')).getPropertyValue('--chat-composer-height')) <= $('.chat-dock').getBoundingClientRect().height + 1, 'The reserved transcript height follows the dock back down');
  assert(text.left >= box.left && text.right <= box.right && text.bottom <= actions.top + .5, 'Textarea fills the field above the action row');
  assert(send.right <= box.right + .5 && actions.bottom <= box.bottom + .5, 'Send controls stay inside the composer at this viewport');
  textarea.blur();
  await frame();
  const resting = getComputedStyle(composer);
  assert(resting.outlineStyle === 'none', 'No separate outline is drawn outside the frame');
  assert(resting.borderColor === tokenColor('--builder-rule', shell) && parseFloat(resting.borderWidth) === 1, 'The resting unstarted composer keeps the faint frame');
  assert(resting.boxShadow === 'none', 'The frame highlight appears only while the composer holds focus');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  textarea.focus();
  await frame();
  const theme = document.documentElement.dataset.theme;
  $('#theme-options [data-theme-val="' + (theme === 'dark' ? 'light' : 'dark') + '"]').click();
  await frame(); await frame();
  const switched = getComputedStyle(composer);
  assert(switched.borderColor === tokenColor('--muted') && parseFloat(switched.borderWidth) === 1, 'The focused neutral boundary follows the live theme');
  assert(switched.boxShadow === 'none', 'The frame highlight never becomes a separate ring');
  $('#theme-options [data-theme-val="' + theme + '"]').click();
  if (compact) {
    assert($('#chat-history-toggle').offsetWidth > 0, 'Compact widths expose a visible History control');
    $('#chat-history-toggle').focus();
    $('#chat-history-toggle').click();
    await frame();
    assert(shell.classList.contains('history-open') && $('#chat-history-dialog').open, 'History opens in a native modal');
    assert(document.activeElement === $('#chat-history-search'), 'Search receives focus inside the modal');
    $('#chat-history-close').click();
    await frame();
    assert(!shell.classList.contains('history-open') && !$('#chat-history-dialog').open, 'Close dismisses History');
    assert(document.activeElement === $('#chat-history-toggle'), 'Focus returns to History');
  }
  const realFetch = window.fetch.bind(window);
  let failOnce = false;
  window.fetch = (input, init) => {
    const raw = typeof input === 'string' ? input : input.url;
    if (new URL(raw, location.href).pathname === '/api/ai/thesis') {
      if (failOnce) { failOnce = false; return Promise.resolve(new Response(JSON.stringify({ error: 'synthetic service failure' }), { status: 503, headers: { 'content-type': 'application/json' } })); }
      return Promise.resolve(new Response(JSON.stringify({ text: 'A local session reply about the opening range.\n\n**Evidence** and *uncertainty* with `risk`.\n\n- First check\n- Second check\n\n```text\n<script>window.__unsafeReply = true</script>\n```\n\n[Safe link](https://example.com) [Unsafe link](javascript:alert(1)) <img src=x onerror=alert(1)>', truncated: false }), { status: 200, headers: { 'content-type': 'application/json' } }));
    }
    return realFetch(input, init);
  };
  const model = $('#ai-model');
  model.append(new Option('GPT Luna', 'gpt-6-luna'));
  model.disabled = false;
  model.value = 'gpt-6-luna';
  textarea.disabled = false;
  $('#ai-run-btn').disabled = false;
  textarea.value = 'Test the opening range with a defined invalidation.';
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
  $('#ai-form').requestSubmit();
  await wait(() => $('#ai-thread').textContent.includes('local session reply'), 'mocked thesis reply');
  const reply = $('#ai-thread .assistant .chat-body');
  assert(reply.querySelector('strong')?.textContent === 'Evidence' && reply.querySelector('em')?.textContent === 'uncertainty', 'Assistant Markdown renders emphasis, not literal delimiters');
  assert(reply.querySelectorAll('li').length === 2 && reply.querySelector('pre code')?.textContent.includes('<script>'), 'Lists and fenced code retain their content');
  assert(reply.querySelectorAll('a').length === 1 && reply.querySelector('a').rel.includes('noopener'), 'Only allowlisted link protocols become navigable');
  assert(!reply.querySelector('script, img') && !window.__unsafeReply, 'Raw HTML is text and never an executable DOM sink');
  const items = () => [...document.querySelectorAll('#chat-history-list .chat-history-item')];
  assert(items().length === 1 && items()[0].textContent.includes('Test the opening range'), 'A submitted thesis appears in local history');
  const stored = JSON.parse(localStorage.getItem('edgeos:builder:chats:v1'));
  assert(stored && stored.sessions.length === 1 && stored.sessions[0].messages.length === 2, 'Local history stores the session and both messages');
  assert(localStorage.getItem('edgeos:builder:active') === stored.sessions[0].id, 'The active session is recorded separately');
  newControl.click();
  await wait(() => $('#ai-thread').children.length === 0 && !$('#chat').classList.contains('started'), 'New chat after a session');
  assert(items().length === 1, 'New chat keeps the previous local session in history');
  if (compact) {
    $('#chat-history-toggle').click();
    await frame();
  }
  items()[0].click();
  await wait(() => $('#chat').classList.contains('started') && $('#ai-thread').textContent.includes('local session reply'), 'Reopening a local session');
  assert(items()[0].getAttribute('aria-current') === 'true', 'The reopened session is marked current in history');
  const thread = $('#ai-thread');
  const savedRows = [...thread.children];
  for (let index = 0; index < 12; index += 1) {
    const row = document.createElement('div');
    row.className = 'chat-msg assistant';
    row.innerHTML = '<span class="chat-role">Advisory</span><div class="chat-body">Scroll row ' + index + '</div>';
    thread.append(row);
  }
  thread.scrollTop = thread.scrollHeight;
  await frame();
  const threadBox = thread.getBoundingClientRect();
  const composerBox = $('.chat-dock').getBoundingClientRect();
  const lastRow = thread.lastElementChild.getBoundingClientRect();
  assert(thread.offsetHeight - thread.clientHeight <= 1, 'The vertical transcript never acquires an extra horizontal scrollbar');
  const transcriptGap = composerBox.top - lastRow.bottom;
  const expectedGap = phone ? 22 : 18;
  assert(Math.abs(transcriptGap - expectedGap) <= 1.5, 'The last transcript row stops one designed gap above the composer: ' + JSON.stringify({ transcriptGap, expectedGap, dockHeight: composerBox.height, reserve: getComputedStyle($('#chat')).getPropertyValue('--chat-composer-height'), scrollTop: thread.scrollTop, scrollHeight: thread.scrollHeight, clientHeight: thread.clientHeight }));
  assert(threadBox.bottom >= composerBox.bottom - .5, 'The transcript scrolls underneath the composer');
  const glass = getComputedStyle($('.chat-dock'), '::before');
  if (CSS.supports('backdrop-filter', 'blur(8px)')) assert(glass.backdropFilter === 'blur(8px)', 'The actual dock surround blurs the transcript beneath it');
  assert(parseFloat(glass.top) === 0 && glass.backgroundImage.includes('70%'), 'Glass has no top cap and conceals text toward its opaque bottom');
  const lastBox = thread.lastElementChild.getBoundingClientRect();
  assert(Math.abs((lastBox.left + lastBox.right - composerBox.left - composerBox.right) / 2) <= 1, 'Prose and composer share a centerline independently of the native gutter');
  const gutter = thread.offsetWidth - thread.clientWidth;
  assert(composerBox.right - parseFloat(glass.right) <= threadBox.right - gutter + 1, 'Glass stays clear of the native scrollbar');
  assert(glass.pointerEvents === 'none', 'The surround cannot intercept transcript or navigation input');
  assert(getComputedStyle(thread).backgroundColor === 'rgba(0, 0, 0, 0)', 'The transcript retains its transparent surface');
  assert(getComputedStyle(composer).backgroundColor !== 'rgba(0, 0, 0, 0)', 'The composer itself keeps its own legible surface');
  thread.replaceChildren(...savedRows);
  thread.scrollTop = thread.scrollHeight;
  await frame();
  // Mocked failure/retry: no external completion or paid request is made.
  failOnce = true;
  textarea.value = 'Synthetic failure check';
  $('#ai-form').requestSubmit();
  await wait(() => !$('#ai-run-btn').disabled && $('#ai-status').textContent === 'Service error', 'failed-request controls restored');
  assert($('#ai-note').dataset.kind === 'error' && !textarea.disabled && !model.disabled, 'Failure is visible and all composer controls recover');
  textarea.value = 'Synthetic retry check';
  $('#ai-form').requestSubmit();
  await wait(() => !$('#ai-run-btn').disabled && $('#ai-status').textContent === 'Connected', 'successful retry');
  assert($('#ai-note').dataset.kind === 'advisory' && !$('#ai-note').textContent.includes('failed'), 'Success clears the previous error feedback');
  window.fetch = realFetch;
  thread.replaceChildren(...savedRows);
  thread.scrollTop = thread.scrollHeight;
  await frame();
  // Native popup and backdrop gestures are covered by layout-compatibility-check.mjs.
  return { passed: true, viewport: innerWidth + 'x' + innerHeight, theme, phone, compact, fieldWidth: Math.round(box.width), fieldHeight: Math.round(box.height), radius: parseFloat(field.borderRadius), padding: parseFloat(field.paddingTop), textareaHeight: Math.round(text.height), send: Math.round(sendButton.width), idleBorder, startedBorder, accent };
}
