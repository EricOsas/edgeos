import { Plugin } from "@opencode/plugin";

import { buildSnapshot, formatSnapshot } from "./snapshot.mjs";

export default Plugin.define({
  id: "edgeos.context-continuity",
  async setup(ctx) {
    const root = ctx.location.project.canonical;
    let dirty = true;
    let cached = "";
    let refreshedAt = 0;

    const refresh = async () => {
      if (!dirty && cached && Date.now() - refreshedAt < 1_000) return cached;
      const snapshot = await buildSnapshot({
        root,
        stateFile: String(ctx.options?.stateFile ?? "docs/PROJECT-STATE.md"),
        graphFile: String(ctx.options?.graphFile ?? "graphify-out/graph.json"),
        maxChangedPaths: Number(ctx.options?.maxChangedPaths ?? 80),
      });
      cached = formatSnapshot(snapshot);
      refreshedAt = Date.now();
      dirty = false;
      return cached;
    };

    const contextHook = await ctx.session.hook("context", async (event) => {
      try {
        event.system.push({ type: "text", text: await refresh() });
      } catch (error) {
        event.system.push({
          type: "text",
          text: `<edgeos-live-state status="stale">Continuity refresh failed: ${error instanceof Error ? error.message : "unknown error"}. Fall back to AGENTS.md, canonical docs and fresh Git status; do not claim freshness.</edgeos-live-state>`,
        });
      }
    });

    const toolHook = await ctx.tool.hook("execute.after", () => {
      dirty = true;
    });

    return async () => {
      await contextHook.dispose();
      await toolHook.dispose();
    };
  },
});
