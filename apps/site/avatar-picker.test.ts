import { expect, test } from "bun:test";
import { AVATAR_SHAPES, avatarOptions } from "./registry/avatar-picker";
import { SHAPES } from "./src/shapes";

test("the picker offers every shape, at the position that draws it", () => {
  expect(Object.entries(AVATAR_SHAPES)).toEqual(SHAPES.map(s => [s.name, s.at]));
});

test("a saved value becomes options, and an empty one changes nothing", () => {
  const base = { traits: { "eye.ratio": 0 } };
  expect(avatarOptions({}, base)).toEqual(base);
  expect(avatarOptions({ shape: "cat", hue: 0 }, base)).toEqual({ traits: { "eye.ratio": 0, shape: 1.65 }, hue: 0, tone: 0.49 });
});
