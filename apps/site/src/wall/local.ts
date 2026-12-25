import { chunkKey } from "./geometry";
import { chunkMap, type ChunkBody } from "./chunk";
import type { Source } from "./source";

const SAVED = "wall:cells";

/**
 * Whether the wall lives in this browser rather than behind the Worker.
 *
 * The default, because the default deploy is GitHub Pages, which serves files
 * and nothing else. A Cloudflare deploy builds with `BUN_PUBLIC_WALL=live`.
 * Guarded like `origin.ts`: `process` does not exist in a browser.
 */
export const LOCAL =
  (typeof process === "undefined" ? undefined : process.env.BUN_PUBLIC_WALL) !== "live";

/** A wall held in memory: every load is instant and nothing changes underneath it. */
export function memorySource(bodies: ChunkBody[]): Source {
  const chunks = chunkMap(bodies);
  let size = bodies.reduce((total, body) => total + body.cells.length, 0);
  return {
    load: async () => false,
    wall: () => ({ chunks, size }),
    claim(chunk, placement) {
      const key = chunkKey(chunk);
      const body = chunks.get(key) ?? { key, version: 0, cells: [] };
      chunks.set(key, { ...body, version: body.version + 1, cells: [...body.cells, placement] });
      size += 1;
    },
  };
}

const isBody = (body: any): body is ChunkBody =>
  typeof body?.key === "string" && Array.isArray(body.cells);

/** `crowd`, plus what this visitor placed, which alone is kept in `localStorage`. */
export function localSource(crowd: ChunkBody[] = []): Source {
  let saved: ChunkBody[] = [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    if (Array.isArray(parsed)) saved = parsed.filter(isBody);
  } catch {
    // No storage, or a body nothing can read: just the crowd.
  }
  const mine = memorySource(saved);
  const source = memorySource(crowd);
  for (const { key, cells } of saved) {
    const [cx, cy] = key.split("_").map(Number) as [number, number];
    for (const cell of cells) source.claim({ cx, cy }, cell);
  }
  return {
    ...source,
    claim(chunk, placement) {
      source.claim(chunk, placement);
      mine.claim(chunk, placement);
      try {
        localStorage.setItem(SAVED, JSON.stringify([...mine.wall().chunks.values()]));
      } catch {
        // Storage full or blocked: the placement still stands for this visit.
      }
    },
  };
}
