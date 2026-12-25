/**
 * Lets someone adjust the face their name gave them: shape, colour, expression.
 *
 * What it hands back is three small values rather than a picture, so the thing
 * to store next to the user is `{ shape: "cat", hue: 190 }`. Turn that back into
 * a face anywhere with `avatarOptions`. "Auto" clears a choice, and an empty
 * value is the face the name draws by itself.
 *
 * The options are native radios, which is where the arrow keys, the single tab
 * stop per group and the announcements come from.
 */
"use client";

import { useId, useState, type ReactNode } from "react";
import { Blobavatar } from "@blobavatar/react";
import { palette, type BlobavatarOptions } from "blobavatar";
import { happy, laughing, love, sleepy, smug, surprised, thinking, wink } from "blobavatar/expression";
import { cn } from "@/lib/utils";

/** Name to `traits.shape`. The ones past 1 are never drawn by a name alone. */
export const AVATAR_SHAPES = {
  round: 0.11,
  organic: 0.35,
  boxy: 0.54,
  capsule: 0.65,
  nub: 0.745,
  cloud: 0.825,
  droplet: 0.888,
  hexagon: 0.933,
  sun: 0.965,
  triangle: 0.99,
  heart: 1.05,
  star: 1.15,
  flower: 1.25,
  diamond: 1.35,
  bear: 1.45,
  ghost: 1.55,
  cat: 1.65,
  bunny: 1.75,
  apple: 1.85,
};

const HUES = { red: 12, orange: 40, yellow: 78, green: 140, teal: 190, blue: 225, purple: 275, pink: 320 };

/** A picked colour brings its own tone, or a pale name would barely show it. */
const TONE = 0.49;

const EXPRESSIONS = { happy, laughing, wink, love, surprised, smug, thinking, sleepy };

/** What was picked. A missing key is left to the name. */
export type AvatarValue = {
  shape?: keyof typeof AVATAR_SHAPES;
  /** In degrees. */
  hue?: number;
  expression?: keyof typeof EXPRESSIONS;
};

/** A saved value as generator options: `<Blobavatar name={n} {...avatarOptions(v)} />`. */
export function avatarOptions(value: AvatarValue, base: BlobavatarOptions = {}): BlobavatarOptions {
  return {
    ...base,
    ...(value.shape && { traits: { ...base.traits, shape: AVATAR_SHAPES[value.shape] } }),
    ...(value.hue !== undefined && { hue: value.hue, tone: base.tone ?? TONE }),
    ...(value.expression && { expression: EXPRESSIONS[value.expression] }),
  };
}

export type AvatarPickerProps = {
  /** The seed, for the preview and for every option. */
  name: string;
  /** Pass this to control the picker, with `onChange`. */
  value?: AvatarValue;
  defaultValue?: AvatarValue;
  onChange?: (value: AvatarValue) => void;
  /** Generator options underneath whatever is picked. */
  blobavatar?: BlobavatarOptions;
  className?: string;
};

export function AvatarPicker({
  name,
  value,
  defaultValue = {},
  onChange,
  blobavatar,
  className,
}: AvatarPickerProps) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;

  const pick = (patch: AvatarValue) => {
    const next = { ...current, ...patch };
    setInner(next);
    onChange?.(next);
  };
  const face = (patch: AvatarValue) => (
    <Blobavatar name={name} {...avatarOptions({ ...current, ...patch }, blobavatar)} alt="" className="size-9" />
  );

  return (
    <div
      className={cn(
        "bg-card text-card-foreground border-border flex w-full flex-col items-center gap-8 rounded-3xl border p-6 sm:flex-row sm:items-start",
        className,
      )}
    >
      <Blobavatar
        name={name}
        {...avatarOptions(current, blobavatar)}
        animate="always"
        title={name}
        className="size-36 shrink-0"
      />
      <div className="flex w-full min-w-0 flex-col gap-6">
        <Group
          legend="Shape"
          options={Object.keys(AVATAR_SHAPES) as NonNullable<AvatarValue["shape"]>[]}
          selected={current.shape}
          onPick={shape => pick({ shape })}
          draw={shape => face({ shape })}
        />
        <Group
          legend="Colour"
          options={Object.keys(HUES) as (keyof typeof HUES)[]}
          selected={(Object.keys(HUES) as (keyof typeof HUES)[]).find(k => HUES[k] === current.hue)}
          onPick={colour => pick({ hue: colour && HUES[colour] })}
          draw={colour => (
            <span className="size-7 rounded-full" style={{ background: palette(HUES[colour], true, blobavatar?.tone ?? TONE).head }} />
          )}
        />
        <Group
          legend="Expression"
          options={Object.keys(EXPRESSIONS) as NonNullable<AvatarValue["expression"]>[]}
          selected={current.expression}
          onPick={expression => pick({ expression })}
          draw={expression => face({ expression })}
        />
      </div>
    </div>
  );
}

function Group<T extends string>({
  legend,
  options,
  selected,
  onPick,
  draw,
}: {
  legend: string;
  options: T[];
  selected: T | undefined;
  onPick: (option: T | undefined) => void;
  draw: (option: T) => ReactNode;
}) {
  const id = useId();
  return (
    <fieldset>
      <legend className="text-muted-foreground mb-2 text-sm">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {[undefined, ...options].map(option => (
          <label key={option ?? "auto"} title={option} className="relative cursor-pointer">
            <input
              type="radio"
              name={id}
              aria-label={option ?? "Auto"}
              checked={selected === option}
              onChange={() => onPick(option)}
              className="peer sr-only"
            />
            <span className="border-border peer-checked:border-primary peer-checked:bg-accent peer-focus-visible:outline-primary grid size-12 place-items-center rounded-2xl border text-xs transition-transform duration-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 active:scale-[0.97]">
              {option ? draw(option) : "Auto"}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
