/* Run with Chrome DevTools evaluate_script. Native keyboard/touch proof is separate. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (condition, message) => { if (!condition) throw Error(message); };
  const wait = async (test, label) => {
    const deadline = performance.now() + 12000;
    while (!test()) {
      if (performance.now() > deadline) throw Error('Timed out: ' + label);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  };
  const rect = element => element.getBoundingClientRect();
  const color = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
  const luminance = rgb => rgb.map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
  const contrast = (foreground, background) => {
    const a = luminance(color(foreground)), b = luminance(color(background));
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  };
  await wait(() => $('#library-tabs')?.children.length, 'initial data');
  const phone = document.documentElement.dataset.navigation === 'phone';
  const link = $('.phone-link[data-section="strategy-library"]');
  assert(link.textContent.trim() === 'Strategy Library', 'Phone label is the full Strategy Library');
  assert(link.getAttribute('aria-label') === 'Strategy Library', 'Full accessible Library name');
  assert(document.querySelectorAll('#phone-nav .phone-link').length === 4 && $('#phone-more'), 'Four destinations plus More preserve the five-item bar');
  if (phone) {
    const controls = [...$('#phone-nav').children];
    const sizes = controls.map(control => parseFloat(getComputedStyle(control).fontSize));
    assert(sizes.every(size => size >= 10 && size <= 12 && Math.abs(size - sizes[0]) < .01), 'All five labels share the readable 10–12px scale');
    for (const control of controls) {
      const span = control.querySelector('span'), text = document.createRange();
      text.selectNodeContents(span);
      const lines = [...text.getClientRects()].filter(line => line.width > 0), bounds = rect(control);
      assert(bounds.width >= 44 && bounds.height >= 44, 'Each phone destination retains a 44px tap target');
      assert(lines.length === 1, control.textContent.trim() + ' stays one unclipped line');
      assert(lines[0].left >= -1 && lines[0].right <= innerWidth + 1, control.textContent.trim() + ' stays inside the viewport');
    }
    const slots = controls.map(control => rect(control).width);
    assert(slots.every(width => Math.abs(width - slots[0]) < 1), 'Five equal navigation slots');
    const pitch = controls.map(control => rect(control).left + slots[controls.indexOf(control)] / 2);
    assert(pitch.slice(1).every((centre, index) => Math.abs((centre - pitch[index]) - (pitch[1] - pitch[0])) < 1), 'Icons sit on one even five-column pitch');
    const bar = rect($('#phone-nav')), builder = rect(controls[2]);
    assert(Math.abs(builder.left + builder.width / 2 - (bar.left + bar.width / 2)) <= 1.5, 'Builder icon is centred in the bar');
    const active = $('#phone-nav').querySelector('.active') || $('#phone-nav').querySelector('[aria-expanded="true"]');
    const pill = getComputedStyle(active, '::before'), icon = rect(active.querySelector('svg')), label = rect(active.querySelector('span')), item = rect(active);
    assert(getComputedStyle(active).backgroundColor === 'rgba(0, 0, 0, 0)', 'Active cell background stays transparent');
    assert(pill.content !== 'none' && parseFloat(pill.width) > 0 && parseFloat(pill.height) > 0 && pill.backgroundColor !== 'rgba(0, 0, 0, 0)', 'Active tab draws an icon pill');
    assert(parseFloat(pill.width) < item.width - 8, 'Pill highlights the icon only, not the whole cell');
    assert(parseFloat(pill.top) + parseFloat(pill.height) <= label.top - item.top + .6, 'Pill stops before the label text');
    assert(icon.width > 0 && parseFloat(pill.height) >= icon.height + 2, 'Pill wraps the icon');
    assert($('#phone-nav').scrollWidth <= $('#phone-nav').clientWidth + 1, 'Phone labels do not overflow the bar');
  }
  const response = await fetch('data/strategy-profiles.json');
  assert(response.ok, 'Profiles load');
  const profiles = await response.json();
  const open = async (platform, name) => {
    $(phone ? '.phone-link[data-section="strategy-library"]' : '.rail-link[data-section="strategy-library"]').click();
    if ($('#lib-search-toggle').getAttribute('aria-expanded') !== 'true') $('#lib-search-toggle').click();
    $('#lib-filter').value = name + ' ' + platform;
    $('#lib-filter').dispatchEvent(new Event('input', {bubbles: true}));
    const card = $('#library-cards .lib-card');
    assert(card?.dataset.strategy === platform + '::' + name, 'Exact strategy/platform card');
    card.click();
    await wait(() => !$('#profile-summary').textContent.startsWith('Loading'), 'profile');
    assert($('#detail').style.display === 'block' && $('#detail-title').textContent === name, 'Detail route');
    assert(!$('#profile-details').open, 'Disclosure starts collapsed for each strategy');
  };
  await open('NT8', 'NQ Precision Bot');
  const source = profiles['NT8::NQ Precision Bot'];
  assert($('#detail-sub').textContent === 'NT8 · NQPrecisionBot · Source aaedab7', 'Header identifies the inspected source');
  assert(!$('#detail-sub').textContent.includes($('#profile-asset').textContent) && $('#profile-asset').textContent === 'NQ DEC26', 'Instrument appears only in its metadata card');
  assert(!$('#profile-version-note').hidden && $('#profile-version-note').textContent.includes('Historical results are not mapped to this revision'), 'Result/source boundary visible while collapsed');
  assert($('#profile-summary').scrollHeight <= $('#profile-summary').clientHeight + 1, 'Summary sentence is not clipped');
  assert($('#profile-parameter-label').textContent === 'Inspected source defaults', 'Defaults are labelled by their source');
  const close = rect($('#detail-close')), header = rect($('#detail > .title-row'));
  assert(Math.abs(close.right - header.right) <= 1 && Math.abs(close.top - header.top) <= 1, 'Close stays at top-right');
  $('#profile-details').open = true;
  await wait(() => $('#profile-details').open, 'expanded disclosure');
  const summary = $('#profile-details summary');
  const sections = [...document.querySelectorAll('.profile-mechanism')];
  assert(sections.length === 8, 'Eight mechanism sections');
  for (const [index, section] of sections.entries()) {
    assert(section.querySelector('h4').textContent === source.sections[index].heading, 'Mechanism heading');
    assert(section.querySelector('p').textContent === source.sections[index].text, 'Complete source-bound paragraph');
  }
  assert($('#profile-rules').hidden, 'Old generic rules do not duplicate source sections');
  assert($('#profile-source-note').textContent.includes(source.source_reference.revision) && $('#profile-source-note').textContent.includes(source.source_reference.sha256), 'Full source reference is available');
  const parameters = [...document.querySelectorAll('#profile-parameters dt')].map(term => ({name: term.textContent, value: term.nextElementSibling.textContent}));
  assert(JSON.stringify(parameters) === JSON.stringify(source.parameters), 'Parameter names and values preserved');
  const summaryGap = rect($('.profile-detail-body')).top - rect(summary).bottom;
  const sectionGaps = sections.slice(1).map((section, index) => {
    const a = rect(sections[index]), b = rect(section);
    const vertical = b.top - a.bottom, horizontal = b.left - a.right;
    return vertical > 0 ? vertical : horizontal;
  });
  assert(rect(summary).height >= 44, 'Disclosure target is at least 44px');
  assert(summaryGap >= 12 && summaryGap <= 17, 'Expanded body has 12–16px clear space below the disclosure');
  assert(sectionGaps.every(gap => gap >= 12 && gap <= 21), 'Mechanism sections stay separated in their column or row');
  const background = getComputedStyle($('#strategy-profile')).backgroundColor;
  const textContrast = contrast(getComputedStyle(sections[0].querySelector('p')).color, background);
  const controlContrast = contrast(getComputedStyle(summary).color, background);
  const noteContrast = Math.min(...['#profile-source-note', '#profile-version-note', '#profile-parameter-note'].map(selector => contrast(getComputedStyle($(selector)).color, background)));
  assert(textContrast >= 4.5 && controlContrast >= 4.5 && noteContrast >= 4.5, 'Profile text, source notes and disclosure meet 4.5:1 contrast');
  assert($('.canvas').scrollWidth <= $('.canvas').clientWidth + 1, 'No page horizontal overflow');
  const measurements = {targetHeight: rect(summary).height, summaryGap, minSectionGap: Math.min(...sectionGaps), textContrast, controlContrast, noteContrast};
  for (const [platform, name] of [['MT5', 'NQ Precision Bot'], ['NT8', 'Sigma ORB']]) {
    await open(platform, name);
    assert($('#detail-sub').textContent === platform || $('#detail-sub').textContent.startsWith(platform + ' · '), 'Source subtitle does not leak to another profile');
    assert($('#profile-version-note').hidden && !$('#profile-version-note').textContent, 'Source/result note resets');
    assert(!document.querySelector('.profile-mechanism') && !$('#profile-rules').hidden, 'Generic profile is restored');
    const profile = profiles[platform + '::' + name];
    assert($('#profile-thesis').textContent === profile.thesis.split(/\n\n+/).join(''), 'Existing platform-specific thesis retained');
    assert($('#profile-source-note').textContent === profile.source_note, 'Existing source attribution retained');
    const rules = [...document.querySelectorAll('#profile-rules li')].map(rule => rule.textContent);
    assert(JSON.stringify(rules) === JSON.stringify(profile.rules), 'Existing platform-specific rules retained');
    if (name === 'Sigma ORB') assert(rules.some(rule => rule.includes('without a protective stop by default')), 'Sigma retains its intentional no-stop default');
  }
  await open('NT8', 'NQ Precision Bot');
  $('#profile-details').open = true;
  $('.canvas').scrollTop = 0;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  assert(!(window.__devtoolsErrors || []).length, 'No uncaught page errors');
  return {passed: true, viewport: {width: innerWidth, height: innerHeight}, theme: document.documentElement.dataset.theme, phone, sections: source.sections.length, preservedParameterCount: parameters.length, crossProfileReset: true, measurements, nativeInput: 'checked separately'};
}
