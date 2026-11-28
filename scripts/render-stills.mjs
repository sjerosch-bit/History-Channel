// Render one preview still per scene:
//   node scripts/render-stills.mjs <outDir> [fraction 0-1] [sceneIds,comma,separated|all] [compositionId] [timings.json]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const root = "/home/user/History-Channel";
const out = process.argv[2];
const frac = Number(process.argv[3] ?? 0.8);
const only = process.argv[4] && process.argv[4] !== "all" ? process.argv[4].split(",").map(Number) : null;
const compId = process.argv[5] ?? "WW1Explained";
const timingsPath = process.argv[6] ?? "src/ww1/timings.json";
const timings = JSON.parse(fs.readFileSync(path.join(root, timingsPath), "utf8"));
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable: "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell" });
for (const s of timings.scenes) {
  if (only && !only.includes(s.id)) continue;
  const t = s.start + (s.end - s.start) * frac;
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * 30));
  await renderStill({ serveUrl, composition, frame, browserExecutable: "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell", output: path.join(out, `s${String(s.id).padStart(2, "0")}.png`), scale: 0.5 });
  console.log("scene", s.id, "frame", frame);
}
