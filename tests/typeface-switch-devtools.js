/* Temporary typeface audition: three choices, persisted before first paint, removable as one card. */
async () => {
  const $ = selector => document.querySelector(selector);
  const assert = (ok, message) => { if (!ok) throw Error(message); };
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const wait = async (predicate, label) => {
    const until = performance.now() + 10000;
    while (!predicate()) { if (performance.now() > until) throw Error("Timed out: " + label); await frame(); }
    await frame();
  };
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
  const selected = value => $("#typeface-options [data-typeface-val=\"" + value + "\"]");
  await untilComplete();
  go("settings");
  await wait(() => $("#settings").style.display !== "none" && $("#typeface-options"), "settings typeface control");
  const group = $("#typeface-options");
  assert(group.getAttribute("role") === "group" && group.getAttribute("aria-label") === "Typeface", "Typeface choices form one labelled group");
  const buttons = Array.from(group.querySelectorAll("button"));
  assert(buttons.length === 3, "Exactly three typefaces are offered");
  assert(document.documentElement.dataset.typeface === "hybrid", "Hybrid is the default before any choice");
  assert(buttons.every(button => button.hasAttribute("aria-pressed")), "Every typeface button exposes its selected state");
  assert(selected("hybrid").getAttribute("aria-pressed") === "true", "Hybrid is announced as selected");
  assert(font(document.body).includes("Public Sans"), "Hybrid keeps Public Sans for interface text");
  assert(font($(".chat-greeting")).includes("Source Serif 4"), "Hybrid keeps Source Serif 4 for reading text");
  selected("sans").click();
  await frame(); await frame();
  assert(document.documentElement.dataset.typeface === "sans", "Public Sans selection applies immediately");
  assert(localStorage.getItem("edgeos:typeface") === "sans", "Public Sans selection is stored");
  assert(selected("sans").getAttribute("aria-pressed") === "true" && selected("hybrid").getAttribute("aria-pressed") === "false", "Only Public Sans is announced as selected");
  assert(font(document.body).includes("Public Sans"), "Public Sans carries interface text");
  assert(font($(".chat-greeting")).includes("Public Sans"), "Public Sans also carries reading text");
  selected("serif").click();
  await frame(); await frame();
  assert(document.documentElement.dataset.typeface === "serif", "Source Serif selection applies immediately");
  assert(localStorage.getItem("edgeos:typeface") === "serif", "Source Serif selection is stored");
  assert(font(document.body).includes("Source Serif 4"), "Source Serif carries interface text");
  assert(font($(".chat-greeting")).includes("Source Serif 4"), "Source Serif also carries reading text");
  const preview = document.createElement("iframe");
  preview.hidden = true;
  preview.src = "/";
  const loaded = new Promise(resolve => preview.addEventListener("load", resolve, { once: true }));
  document.body.append(preview);
  await loaded;
  const child = preview.contentDocument;
  assert(child && child.documentElement.getAttribute("data-typeface") === "serif", "A fresh document restores Source Serif before the app runs");
  assert(child.body && font(child.body).includes("Source Serif 4"), "The restored typeface reaches the fresh document body");
  preview.remove();
  selected("hybrid").click();
  await frame(); await frame();
  assert(document.documentElement.dataset.typeface === "hybrid", "Hybrid can be restored");
  assert(localStorage.getItem("edgeos:typeface") === "hybrid", "Hybrid restoration is stored");
  assert(font(document.body).includes("Public Sans") && font($(".chat-greeting")).includes("Source Serif 4"), "Hybrid restores both families");
  assert(document.documentElement.scrollWidth <= innerWidth + 1, "Typeface choices do not create horizontal page overflow");
  return { passed: true, viewport: innerWidth + "x" + innerHeight, phone: document.documentElement.dataset.navigation === "phone", choices: buttons.length };
}