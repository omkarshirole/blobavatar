import { describe, expect, test } from "bun:test";
import { MIGRATABLE, transform } from "../src/index";

describe("rewriting specifiers", () => {
  const FORMS: [string, string, string][] = [
    ["named import", 'import { Blobavatar } from "blobavatar/react";', 'import { Blobavatar } from "@blobavatar/react";'],
    ["single quotes", "import { Blobavatar } from 'blobavatar/vue';", "import { Blobavatar } from '@blobavatar/vue';"],
    ["side-effect import", 'import "blobavatar/react";', 'import "@blobavatar/react";'],
    ["dynamic import", 'const m = await import("blobavatar/vue");', 'const m = await import("@blobavatar/vue");'],
    ["require", 'const { Blobavatar } = require("blobavatar/react");', 'const { Blobavatar } = require("@blobavatar/react");'],
    ["export from", 'export { Blobavatar } from "blobavatar/react";', 'export { Blobavatar } from "@blobavatar/react";'],
    ["type import", 'import type { BlobavatarProps } from "blobavatar/react";', 'import type { BlobavatarProps } from "@blobavatar/react";'],
    ["a json dependency key", '{ "blobavatar/react": "2.x" }', '{ "@blobavatar/react": "2.x" }'],
    ["prose in a comment", "// see blobavatar/react for the union", "// see @blobavatar/react for the union"],
  ];

  for (const [what, before, after] of FORMS) {
    test(what, () => expect(transform(before).code).toBe(after));
  }

  test("reports the line each rewrite landed on", () => {
    const { changes } = transform('a\nimport "blobavatar/react";\nb\nimport "blobavatar/vue";\n');
    expect(changes.map((c) => [c.line, c.to])).toEqual([
      [2, "@blobavatar/react"],
      [4, "@blobavatar/vue"],
    ]);
  });
});

describe("what it must not touch", () => {
  /**
   * The property that makes the codemod safe to run twice, or to run on a
   * partially-migrated tree — which is what actually happens, because people
   * migrate one directory, get interrupted, and come back.
   */
  test("running it on already-migrated code is a no-op", () => {
    const migrated = 'import { Blobavatar } from "@blobavatar/react";';
    expect(transform(migrated).code).toBe(migrated);
    expect(transform(migrated).changes).toEqual([]);
  });

  test("transforming twice is the same as transforming once", () => {
    const src = 'import { Blobavatar } from "blobavatar/react";';
    const once = transform(src).code;
    expect(transform(once).code).toBe(once);
  });

  test("leaves core entry points alone", () => {
    for (const kept of ["blobavatar", "blobavatar/blob", "blobavatar/uri", "blobavatar/expression", "blobavatar/motion.css", "blobavatar/internal"]) {
      const src = `import x from "${kept}";`;
      expect(transform(src).code).toBe(src);
    }
  });

  test("does not fire on a longer word that merely starts the same", () => {
    // `blobavatar/reactive` is not `@blobavatar/react`, and a word-boundary-free
    // regex would have quietly produced `@blobavatar/reactive`.
    const src = 'import x from "blobavatar/reactive";';
    expect(transform(src).code).toBe(src);
  });

  test("does not fire inside a longer package name", () => {
    const src = 'import x from "not-blobavatar/react";';
    expect(transform(src).changes).toEqual([]);
  });
});

describe("which files it opens", () => {
  test("covers the ecosystems an adapter is used from", () => {
    for (const name of ["a.ts", "a.tsx", "a.js", "a.jsx", "a.mts", "a.mjs", "App.vue", "App.svelte", "page.astro", "package.json", "README.md", "index.html"])
      expect(MIGRATABLE.test(name)).toBe(true);
  });

  test("skips what could not contain a specifier", () => {
    for (const name of ["logo.svg", "styles.css", "bun.lock", "photo.png"])
      expect(MIGRATABLE.test(name)).toBe(false);
  });
});
