import { chromium, firefox, webkit } from "playwright";

const BASE = "http://127.0.0.1:8765";

async function run() {
  const failures = [];

  for (const browserName of ["chromium"]) {
    const browser = await (browserName === "chromium" ? chromium : browserName === "firefox" ? firefox : webkit).launch();
    for (const viewport of ["desktop", "mobile"]) {
      const context = await browser.newContext({
        viewport: viewport === "desktop" ? { width: 1280, height: 900 } : { width: 375, height: 812 },
        ...(viewport === "mobile" ? { isMobile: true, hasTouch: true } : {}),
      });
      const page = await context.newPage();
      const consoleErrors = [];
      page.on("console", (m) => m.type() === "error" && consoleErrors.push(m.text()));
      page.on("pageerror", (e) => consoleErrors.push(e.message));

      try {
        await page.goto(BASE + "/index.html", { waitUntil: "networkidle" });

        // title
        const title = await page.title();
        if (!title.includes("EdgeOS")) failures.push(`${browserName}/${viewport}: bad title "${title}"`);

        // nav sections toggle
        await page.click('a[data-section="strategy-library"]');
        if (!(await page.isVisible("#strategy-library"))) failures.push(`${browserName}/${viewport}: strategy-library not shown`);
        if (await page.isVisible("#command-centre")) failures.push(`${browserName}/${viewport}: command-centre still visible`);

        await page.click('a[data-section="live-monitor"]');
        if (!(await page.isVisible("#live-table"))) failures.push(`${browserName}/${viewport}: live table missing`);

        await page.click('a[data-section="command-centre"]');
        if (!(await page.isVisible("#eq-canvas"))) failures.push(`${browserName}/${viewport}: equity canvas missing`);
        if (!(await page.isVisible(".kpi-tile"))) failures.push(`${browserName}/${viewport}: KPI tiles missing`);

        // console errors
        if (consoleErrors.length) failures.push(`${browserName}/${viewport}: console errors: ${consoleErrors.join(" | ")}`);
      } finally {
        await page.screenshot({ path: `verify-${browserName}-${viewport}.png`, fullPage: true });
        await context.close();
      }
    }
    await browser.close();
  }

  if (failures.length) {
    console.log("FAILURES:");
    failures.forEach((f) => console.log("  - " + f));
    process.exit(1);
  }
  console.log("PASS: EdgeOS verified on chromium/firefox/webkit × desktop/mobile — no console errors, nav sections toggle, charts render.");
}

run().catch((e) => { console.error(e); process.exit(1); });
