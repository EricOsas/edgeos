/* Run as Chrome MCP classic script, then call __edgeConsistency.checkpoint/check. */
(() => {
  if (window.__edgeConsistency) return { armed: true };
  const rail = document.querySelector(".rail"), shell = document.querySelector(".shell");
  const currentCanvas = () => document.querySelector("#eq-canvas"), batches = [], checkpoints = [], themes = [];
  if (!rail || !shell) throw Error("Sidebar elements missing");
  const groups = new WeakMap(), arc = CanvasRenderingContext2D.prototype.arc;
  CanvasRenderingContext2D.prototype.arc = function (...args) {
    if (this.fillStyle === "#c49038" && !this.canvas.isConnected) {
      let batch = groups.get(this.canvas);
      if (!batch) { batch = { width: this.canvas.width, count: 0 }; groups.set(this.canvas, batch); batches.push(batch); }
      batch.count++;
    }
    return arc.apply(this, args);
  };
  const read = () => {
    const layout = currentCanvas()?._equityLayout, latest = batches.at(-1);
    return { theme: document.documentElement.dataset.theme, pinned: shell.classList.contains("rail-pinned"),
      viewport: [innerWidth, innerHeight, devicePixelRatio], viewportKey: layout?.viewport,
      plotWidth: currentCanvas()?.parentElement.clientWidth, layoutWidth: layout?.width,
      bitmapWidth: currentCanvas()?.width / devicePixelRatio, count: latest?.count,
      peakIndices: layout?.peakIndices?.slice(), range: layout?.range };
  };
  new MutationObserver(() => {
    const start = performance.now(), run = { theme: document.documentElement.dataset.theme, frames: [], done: false };
    themes.push(run);
    const sample = () => {
      const actual = getComputedStyle(rail).backgroundColor;
      const card = getComputedStyle(document.querySelector(".card")).backgroundColor;
      const link = getComputedStyle(rail.querySelector(".rail-link")).color;
      const chart = currentCanvas(), chartTheme = chart?.offsetParent ? chart._equityLayout?.isLight : undefined;
      const movingColors = [rail, ...rail.querySelectorAll(".rail-link, .pin-toggle")].flatMap(el =>
        el.getAnimations().filter(a => ["background", "background-color", "color", "border-color"].includes(a.transitionProperty)));
      run.frames.push({ dt: performance.now() - start, actual, card, link, chartTheme, movingColors: movingColors.length });
      if (performance.now() - start < 450) requestAnimationFrame(sample);
      else { run.final = run.frames.at(-1); run.done = true; }
    };
    requestAnimationFrame(sample);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.__edgeConsistency = {
    read,
    checkpoint(label) { const item = { label, ...read() }; checkpoints.push(item); return item; },
    async settle(label) {
      const end = performance.now() + 5000;
      let stable = 0;
      while (performance.now() < end) {
        await new Promise(requestAnimationFrame);
        const item = read();
        const moving = shell.getAnimations().some(a => a.transitionProperty === "grid-template-columns");
        stable = !moving && item.layoutWidth === item.plotWidth && Math.abs(item.bitmapWidth - item.plotWidth) < 1 ? stable + 1 : 0;
        if (stable === 3) return this.checkpoint(label);
      }
      throw Error("Chart geometry did not settle: " + JSON.stringify(read()));
    },
    clear() { checkpoints.length = 0; themes.length = 0; },
    check() {
      const assert = (ok, why) => { if (!ok) throw Error(why); };
      assert(checkpoints.length >= 3, "Capture unpinned, pinned and unpinned checkpoints");
      assert(checkpoints.every(p => p.layoutWidth === p.plotWidth && Math.abs(p.bitmapWidth - p.plotWidth) < 1), "Container, cached layout and bitmap disagree");
      assert(checkpoints.every(p => p.viewportKey === p.viewport.join(":")), "Viewport/DPR layout cache is stale");
      assert(checkpoints.some(p => p.pinned && p.plotWidth < checkpoints[0].plotWidth), "Pinned chart did not narrow");
      assert(checkpoints.at(-1).plotWidth === checkpoints[0].plotWidth, "Unpin did not restore chart width");
      assert(checkpoints.every(p => p.count === checkpoints[0].count), "Peak markers changed with sidebar width: " + checkpoints.map(p => p.count).join(", "));
      const withPlan = checkpoints.filter(p => p.peakIndices);
      assert(withPlan.every(p => JSON.stringify(p.peakIndices) === JSON.stringify(withPlan[0].peakIndices)), "Peak identities changed");
      const layout = currentCanvas()?._equityLayout;
      if (layout.peakIndices) {
        let max = -Infinity; const highs = [];
        layout.vals.forEach((v, i) => { if (v > max) { max = v; highs.push(i); } });
        assert(JSON.stringify(layout.peakIndices) === JSON.stringify(highs), "Missing or incorrect record-high marker");
        assert(layout.peakIndices.length === batches.at(-1)?.count, "Marker plan differs from painted dots");
      }
      assert(themes.length >= 2 && themes.every(r => r.done), "Capture both theme directions");
      const mismatch = (f, r) => f.actual !== r.final.actual || f.card !== r.final.card || f.link !== r.final.link || f.movingColors || (f.chartTheme !== undefined && f.chartTheme !== (r.theme === "light"));
      assert(themes.some(r => r.theme === "light") && themes.some(r => r.theme === "dark"), "Both themes required");
      assert(themes.find(r => r.theme === "light").final.actual !== themes.find(r => r.theme === "dark").final.actual, "Theme palette did not change");
      assert(themes.every(r => r.frames.every(f => !mismatch(f, r))), "Sidebar theme lags main surfaces");
      return { checkpoints: checkpoints.map(({ peakIndices, ...item }) => item), themes: themes.map(r => ({ theme: r.theme, frames: r.frames.length, maxGap: Math.max(...r.frames.slice(1).map((f, i) => f.dt - r.frames[i].dt)), mismatchFrames: r.frames.filter(f => mismatch(f, r)).length })) };
    },
    themeProof() { return themes.map(r => ({ theme: r.theme, done: r.done, frames: r.frames, final: r.final })); }
  };
  return { armed: true };
})();
