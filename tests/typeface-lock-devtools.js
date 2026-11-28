/* Hybrid is the fixed site typeface; the temporary audition card is gone. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const untilComplete = async () => {
    const until = performance.now() + 15000;
    while (document.readyState !== "complete" || !$("#settings")) {
      if (performance.now() > until) throw Error("Timed out: document did not finish parsing");
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  };
  const go = section => {
    if (document.documentElement.dataset.navigation === "phone" && !$(".shell").classList.contains("rail-open")) $("#phone-more").click();
    $(".rail-link[data-section=\"" + section + "\"]").click();
  };
  const font = element => getComputedStyle(element).fontFamily;
  await untilComplete();
  go("settings");
  await frame();
  assert(!$("#typeface-options") && !$("#typeface-note"), "The temporary typeface card is removed");
  assert(!document.documentElement.hasAttribute("data-typeface"), "No runtime typeface switch remains");
  assert(font(document.body).includes("Public Sans"), "Hybrid keeps Public Sans for interface text");
  assert(font($(".chat-greeting")).includes("Source Serif 4"), "Hybrid keeps Source Serif 4 for reading text");
  try { localStorage.setItem("edgeos:typeface", "serif"); } catch (error) {}
  const preview = document.createElement("iframe");
  preview.hidden = true;
  preview.src = "/";
  const loaded = new Promise(resolve => preview.addEventListener("load", resolve, { once: true }));
  document.body.append(preview);
  await loaded;
  const child = preview.contentDocument;
  assert(child && !child.documentElement.hasAttribute("data-typeface"), "A stale saved choice cannot re-enable a typeface switch");
  assert(child.body && font(child.body).includes("Public Sans"), "A fresh document still uses Public Sans for interface text");
  assert(child.body && font(child.querySelector(".chat-greeting")).includes("Source Serif 4"), "A fresh document still uses Source Serif 4 for reading text");
  preview.remove();
  assert(document.documentElement.scrollWidth <= innerWidth + 1, "Settings does not create horizontal page overflow");
  return { passed: true, viewport: innerWidth + "x" + innerHeight, phone: document.documentElement.dataset.navigation === "phone", locked: !$("#typeface-options") };
}
