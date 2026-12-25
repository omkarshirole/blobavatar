/**
 * Builds the published bin: one plain-JS ESM file, with the three real runtime
 * dependencies — `blobavatar`, its frozen-v1 alias `blobavatar-v1`, and
 * `@resvg/resvg-js` — left external, to be resolved from the consumer's
 * node_modules. Everything under `src/` is bundled in.
 */
import { chmod } from "node:fs/promises";

const result = await Bun.build({
  entrypoints: ["src/main.ts"],
  outdir: "dist",
  target: "node",
  format: "esm",
  naming: "blobavatar.mjs",
  external: ["blobavatar", "blobavatar/*", "blobavatar-v1", "blobavatar-v1/*", "@resvg/resvg-js"],
  banner: "#!/usr/bin/env node",
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

await chmod("dist/blobavatar.mjs", 0o755);
const built = result.outputs[0];
console.log(`✓ dist/blobavatar.mjs (${built ? built.size : "?"} bytes)`);
