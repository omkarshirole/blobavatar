import { afterEach, beforeEach, expect, test } from "bun:test";
import { localSource } from "./local";

const store = new Map<string, string>();
const before = globalThis.localStorage;
beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  } as Storage;
});
afterEach(() => {
  globalThis.localStorage = before;
});

const chunk = { cx: 0, cy: 0 };
const mine = { index: 0, seed: "omkar", expression: "happy", at: 1 };

test("a placement is still there on the next visit", () => {
  localSource().claim(chunk, mine);
  const { chunks, size } = localSource().wall();
  expect(size).toBe(1);
  expect([...chunks.values()][0]!.cells).toEqual([mine]);
});

test("unreadable storage is an empty wall, not a crash", () => {
  for (const junk of ["{", "null", '{"a":1}', '[1,null,{"key":"0_0"}]']) {
    store.set("wall:cells", junk);
    expect(localSource().wall().size).toBe(0);
  }
});

test("full storage still draws the placement", () => {
  globalThis.localStorage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  const source = localSource();
  source.claim(chunk, mine);
  expect(source.wall().size).toBe(1);
});
