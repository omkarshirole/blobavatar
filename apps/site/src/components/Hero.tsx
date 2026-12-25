import { useEffect, useRef, useState } from "react";
import { Blobavatar } from "@blobavatar/react";
import type { BlobavatarOptions } from "blobavatar";
import {
  happy,
  idle,
  love,
  mad,
  sad,
  scared,
  shy,
  sick,
  sleepy,
  smug,
  surprised,
  thinking, laughing, shocked, suspicious, dizzy, determined, pleading,
  unsure,
  wink,
  type Expression,
} from "blobavatar/expression";
import { Segmented, SegmentedItem } from "@/components/ui/segmented";
import { Tile } from "@/components/ui/tile";
import { Snippet } from "@/components/ui/snippet";
import { SHAPES, type ShapeOption } from "@/shapes";
import { Install } from "@/components/ui/install";
import { Caret, FrameworkMenu } from "@/components/ui/framework-menu";
import {
  attrExpr,
  attrString,
  close,
  comment,
  exprClose,
  exprOpen,
  infoFor,
  installFor,
  isManager,
  MANAGERS,
  SHADCN_FILE,
  type Manager,
  wrap,
  type Framework,
} from "@/frameworks";
import { EggMark, eggFor } from "@/eggs";
import { cn } from "@/lib/utils";
import { useGaze } from "@blobavatar/react/gaze";
import {
  createParser,
  debounce,
  parseAsNumberLiteral,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";

const BACKGROUNDS = ["none", "squircle", "circle", "square"] as const;
type Background = (typeof BACKGROUNDS)[number];

/**
 * Eight stops around the wheel plus an auto chip.
 *
 * `hue` is genuinely tri-state — unset means the seed drives color, which is
 * the library's default and the more interesting behaviour. A bare 0-360 slider
 * has nowhere to express "unset", and implies a precision nobody tuning a
 * landing page wants.
 */
const HUES = [12, 40, 78, 140, 190, 225, 275, 320] as const;

/**
 * One silhouette option: its name and the trait position that selects it.
 */
type Shape = ShapeOption;

/**
 * The roster, paired with the identifier you would import to get it.
 *
 * The name is not decoration: it is what the snippet writes into both the
 * import and the prop, so the picker and the generated code cannot drift. That
 * is also why `idle` is in the list rather than being a separate "off" control
 * — it is a real expression with a real export, and it is the one the snippet
 * omits, because omitting `expression` is what `idle` means.
 */
const EXPRESSIONS = [
  { name: "idle", value: idle },
  { name: "happy", value: happy },
  { name: "sad", value: sad },
  { name: "mad", value: mad },
  { name: "surprised", value: surprised },
  { name: "wink", value: wink },
  { name: "sleepy", value: sleepy },
  { name: "smug", value: smug },
  { name: "unsure", value: unsure },
  { name: "scared", value: scared },
  { name: "love", value: love },
  { name: "shy", value: shy },
  { name: "sick", value: sick },
  { name: "thinking", value: thinking },
  { name: "laughing", value: laughing },
  { name: "shocked", value: shocked },
  { name: "suspicious", value: suspicious },
  { name: "dizzy", value: dizzy },
  { name: "determined", value: determined },
  { name: "pleading", value: pleading },
] as const;

type ExpressionOption = (typeof EXPRESSIONS)[number];

function parseAsNamedObject<T extends { name: string }>(list: readonly T[]) {
  return createParser({
    parse(query) {
      const item = list.find((p) => p.name === query);
      return item ?? null;
    },
    serialize(item) {
      return item.name;
    },
    eq: (a, b) => a.name === b.name,
  });
}

const controlsSearchParams = {
  name: parseAsString.withDefault("omkar"),
  background: parseAsStringLiteral(BACKGROUNDS).withDefault("none"),
  hue: parseAsNumberLiteral(HUES),
  expression: parseAsNamedObject(EXPRESSIONS).withDefault(EXPRESSIONS[0]),
  shape: parseAsNamedObject(SHAPES),
};

function useControls() {
  return useQueryStates(controlsSearchParams);
}

/**
 * How long a reaction is held before it releases back to the picked expression.
 *
 * Measured from the click, so it *contains* the morph in rather than following
 * it: at 300ms in and 400ms back the face sits at full strength for the
 * remainder, and the click lasts about 2s end to end. Long enough to register
 * as an expression rather than a flicker, short enough that a second click
 * never feels blocked.
 */
const HOLD = 1500;

/**
 * The hero's generator, in whichever framework you are reading.
 *
 * Four axes rather than the editor's twenty, and otherwise the same job — so
 * the spellings come from the same table (`@/frameworks`) rather than being
 * decided again here. Two generators is a deliberate split; two answers to
 * "how does Vue write a bound prop" would not be.
 *
 * Exported for `Hero.test.ts` and for nothing else. The editor's equivalent got
 * a module of its own on the grounds that a generator inside a component is
 * testable only by rendering one; that is true of a *private* one, and a named
 * export is the cheaper half of the same fix. It stays here because its inputs
 * — `Background`, `ExpressionOption`, `Shape` — are this file's, and moving four types out to
 * follow one function would be the larger change, not the smaller one.
 */
export function snippet(
  fw: Framework,
  seed: string,
  background: Background,
  hue: number | null,
  expression: ExpressionOption,
  shape: Shape | null,
) {
  const posed = expression.value !== idle;
  const { pkg, flavor, native } = infoFor(fw);

  /*
    This snippet always animates, which is the one axis it does not offer a
    choice about, so React Native's difference lands here rather than being
    avoidable. There, the loops are worklets in a second component behind a
    second entry point, the stylesheet does not exist, and `animate` is a
    boolean the app drives because the platform has no `:hover` to key off.
    `src/editor/snippet.ts` carries the long version of the same note.
  */
  const tag = native ? "AnimatedBlobavatar" : "Blobavatar";

  const imports = [
    native
      ? `import { AnimatedBlobavatar } from "${pkg}/animated";`
      : `import { Blobavatar } from "${pkg}";`,
  ];
  // Expressions are values, not strings, and they are core's rather than any
  // adapter's — so this import is the one line of the six that is identical in
  // all six.
  if (posed) imports.push(`import { ${expression.name} } from "blobavatar/expression";`);
  if (!native) imports.push(`import "blobavatar/motion.css";`);

  // Only what differs from the defaults. A snippet that restates every default
  // reads as configuration you are obliged to supply, which is the opposite of
  // what a one-prop library wants to advertise.
  const props = [attrString(flavor, "name", seed || "blobavatar")];
  // Except this one, which has no default to differ from: React Native has no
  // CSS box for a size to be inherited from, so the prop is required and a
  // snippet without it pastes into an app and renders nothing.
  if (native) props.push(attrExpr(flavor, "size", "48"));
  if (shape) props.push(attrExpr(flavor, "traits", `{ shape: ${shape.at} }`));
  if (background !== "none") props.push(attrString(flavor, "background", background));
  if (hue !== null) props.push(attrExpr(flavor, "hue", String(hue)));
  if (posed) props.push(attrExpr(flavor, "expression", expression.name));
  props.push(native ? "animate" : attrString(flavor, "animate", "hover"));

  // The one line here that cannot be read off the code. `0.885` is a position in
  // a range, not a measurement, and nothing about it says "cloud" — so the name
  // goes above the element, where a comment is legal. Inside the attribute list
  // it would not be: no flavor here has a line comment between props. Which
  // comment it is belongs to the flavor — `//` renders as text in a template.
  const note = shape ? [comment(flavor, `shape: ${shape.name}`)] : [];

  return wrap(flavor, imports, [
    ...note,
    `<${tag}`,
    ...props.map((p) => `  ${p}`),
    close(flavor),
  ]);
}

/**
 * The same four axes, as the shadcn item's usage.
 *
 * A separate emitter rather than a sixth flavor of the one above, because
 * nothing it shares with the adapters survives the change of subject: the
 * import is the consumer's own alias, the element takes a `src` no adapter has,
 * and every tuned option moves one level down into a `blobavatar` prop. A branch
 * inside `snippet` would have been five conditionals in a function whose whole
 * shape is "spell these props for this flavor".
 *
 * JSX only, and not by omission — the wrapper is React. `installFor` is what
 * decides this snippet is on screen, and it returns the shadcn command for
 * every framework, which is a small dishonesty the picker's disappearance
 * covers: under this manager the framework axis has no meaning to express.
 */
export function shadcnSnippet(
  seed: string,
  background: Background,
  hue: number | null,
  expression: ExpressionOption,
  shape: Shape | null,
) {
  const posed = expression.value !== idle;

  // The filename with its extension dropped, not `SHADCN_FILE` itself — that
  // constant is the label above the code box, and an import specifier that
  // carried `.tsx` would not resolve in any of the bundlers this lands in.
  const from = SHADCN_FILE.replace(/\.tsx$/, "");
  const imports = [`import { Blobavatar } from "@/components/ui/${from}";`];
  if (posed) imports.unshift(`import { ${expression.name} } from "blobavatar/expression";`);
  imports.push(`import "blobavatar/motion.css";`);

  // Everything the adapters take as props, one level down. `animate` is always
  // here, so the object is never empty and never needs a conditional.
  const opts: string[] = [];
  if (shape) opts.push(`traits: { shape: ${shape.at} },`);
  if (background !== "none") opts.push(`background: "${background}",`);
  if (hue !== null) opts.push(`hue: ${hue},`);
  if (posed) opts.push(`expression: ${expression.name},`);
  opts.push(`animate: "hover",`);

  return wrap("jsx", imports, [
    ...(shape ? [comment("jsx", `shape: ${shape.name}`)] : []),
    `<Blobavatar`,
    `  ${attrString("jsx", "name", seed || "blobavatar")}`,
    // The whole point of the wrapper: a real picture when there is one, the
    // blobavatar when there is not. A snippet that omitted it would be the
    // adapter's usage with a longer import.
    `  src={user.avatarUrl}`,
    `  ${exprOpen("jsx", "blobavatar")}`,
    ...opts.map(line => `    ${line}`),
    `  ${exprClose("jsx")}`,
    close("jsx"),
  ]);
}

type Tab = "shape" | "expression" | "style";

export function Hero() {
  const [{ name: seed, background, hue, expression, shape }, setControls] =
    useControls();

  /**
   * Which adapter the snippet is written in.
   *
   * The hero's four axes are about the blobavatar; this one is about you, and it
   * is the only control here that changes no pixel of the preview. It earns its
   * place anyway: the page's argument is "this is four lines you can paste",
   * and that argument is only made to a React reader if the four lines are the
   * only ones on offer.
   */
  const [fw, setFw] = useState<Framework>("react");
  /**
   * How you install it, which under `shadcn` also decides what you import.
   *
   * Separate state from `fw` rather than folded into it: the two are genuinely
   * independent for three of the four values, and a reader who picked pnpm and
   * then picked svelte expects to still be on pnpm.
   */
  const [pm, setPm] = useState<Manager>("bun");
  /** Whether the framework list is open. Controlled — see `FrameworkMenu`. */
  const [picking, setPicking] = useState(false);

  // Under shadcn the framework axis has nothing to say — the item is React, and
  // the file it installs is the consumer's own. Hoisted so the three places
  // that branch on it read as one decision rather than three.
  const shadcn = pm === "shadcn";

  /**
   * A reaction is a temporary override of the picked expression, not a replacement
   * for it — clicking the big blobavatar borrows the face and gives it back. Held
   * separately for exactly that reason: `null` here means "show what the picker
   * says", so the release is a single `setBurst(null)` and the picker never has
   * to be restored to a value it was already holding.
   */
  const [burst, setBurst] = useState<Expression | null>(null);
  const release = useRef<ReturnType<typeof setTimeout>>(null);
  const [tab, setTab] = useState<Tab>("shape");

  /**
   * A few names render as themselves instead of as a hash — see `@/eggs`.
   *
   * Only the face is swapped. The panel keeps tuning a real blobavatar and the
   * snippet keeps printing the code that produces one, because both are claims
   * about the library and the library has no eggs in it — the same name in a
   * consumer's app renders a blob, and a snippet that implied otherwise would be
   * the one part of this joke that costs somebody an afternoon.
   */
  const egg = eggFor(seed);

  /**
   * A mark has no expression to burst into, so the click gets its own reaction.
   *
   * A flag rather than a timer, unlike `burst`: the animation itself is the
   * duration, and `onAnimationEnd` is a more honest end than a number that has
   * to be kept in sync with the keyframes.
   */
  const [nudge, setNudge] = useState(false);

  useEffect(() => () => clearTimeout(release.current ?? undefined), []);

  /**
   * The gaze layer: this blobavatar's eyes follow the pointer. See
   * `@blobavatar/react/gaze` for the hook and `blobavatar/gaze` for what it drives.
   * The one decision that is actually this page's is the excursion, and it is
   * the option below rather than a rule in `styles.css`.
   *
   * It used to be the rule, and the rule was silently winning. `useGaze` writes
   * `--mo-track-travel` inline on the element it is given, which is the
   * `<svg>`, and `gaze.css` reads it on the `.mo-eyes` group inside. A
   * `.hero-blobavatar .mo-eyes { --mo-track-travel: … }` matches that group
   * directly, and a declaration on the element always beats a value inherited
   * from an ancestor, so the eyes never saw what the hook wrote and `travel`
   * did nothing at all. One owner, here.
   *
   * The pointer gate the rule used to sit behind is not lost with it. The
   * driver watches `(hover: hover) and (pointer: fine)` itself and only
   * attaches while it matches, so on a touch screen `--mo-track-x/y` stay at
   * their registered `0` and the excursion has nothing to multiply.
   *
   * In viewBox units, so this is 3% of a face 100 units across rather than
   * three screen pixels. The idle saccade's widest stop is a median 1.4 units,
   * so a little over twice an idle glance. It has to be: that one is a rove and
   * this is a deliberate look, carried by two small capsules.
   *
   * No `egg` key any more, and that is the hook earning its place rather than a
   * tidy-up. This used to be an effect keyed on `egg` because a mark takes the
   * face's slot entirely, so the ref is null on those renders and there is
   * nothing to drive — a dependency that had to be remembered, and that says
   * nothing about gaze to anyone reading it. `useGaze` hands back a callback
   * ref, so the driver's life follows the element's exactly and a blobavatar that
   * is swapped out simply detaches.
   *
   * Nothing else in the render can invalidate it: it writes only
   * `--mo-track-*`, which React never touches, so an expression change, a hue
   * change or a remount of the SVG's contents all leave it running.
   *
   * The aim is asked for and not assumed. A driver is armed by mounting and
   * aimed by a target, so following the cursor — the thing this page wants and
   * the thing the layer is named for — is a thing this page says out loud. It
   * never changes here, so it is the option rather than the function: this
   * blobavatar watches the pointer for its whole life and has no second thing to
   * look at.
   */
  const { ref: face } = useGaze({ travel: 12, lookAt: "pointer" });

  const shown = burst ?? expression.value;
  /**
   * The burst pattern the library documents: an expression is a latched state,
   * so the consumer owns the timer that puts it back. This is that consumer.
   *
   * Drawn from the pool minus whatever is currently showing, because a click
   * that re-picks the same expression looks like a click that did nothing.
   */
  const react = () => {
    const pool = EXPRESSIONS.filter((p) => p.value !== shown && p.value !== idle);
    setBurst(pool[Math.floor(Math.random() * pool.length)]!.value);
    clearTimeout(release.current ?? undefined);
    release.current = setTimeout(() => setBurst(null), HOLD);
  };

  const pick = (p: ExpressionOption) => {
    clearTimeout(release.current ?? undefined);
    setBurst(null);
    setControls({ expression: p });
  };

  const opts: BlobavatarOptions = {
    background: background === "none" ? false : background,
    hue: hue ?? undefined,
    expression: shown,
    // Sparse on purpose: pinning `shape` leaves every other trait — eye gap,
    // body ratio, tilt — coming from the name, so picking a cloud still gives
    // you *your* cloud rather than the same cloud everybody else gets.
    traits: shape ? { shape: shape.at } : undefined,
  };

  const seeded = seed || " ";

  return (
    <>
      <section className="mx-auto max-w-5xl px-5 pt-12">
        <div className="text-center">
          <h1 className="display text-[clamp(2.5rem,7vw,4.5rem)]">Every name has a face.</h1>
          <p className="text-muted mx-auto mt-3 max-w-3xl text-lg leading-snug text-balance sm:text-xl">
            blobavatar draws a little character from any string. The same name always gets the same one.
          </p>
        </div>

        {/* The face and its controls share one surface, so what you tune is never behind what tunes it. */}
        <div className="bg-raised mt-9 grid overflow-hidden rounded-[2rem] md:grid-cols-[1fr_1.05fr]">
          <div className="flex flex-col items-center justify-center gap-6 px-6 py-8 sm:py-10">
            {/* The blobavatar keeps its own `role="img"`; the button carries the action. */}
            <button
              type="button"
              onClick={egg ? () => setNudge(true) : react}
              aria-label={egg ? "Nudge" : "React"}
              className="rounded-full"
            >
              {egg ? (
                <EggMark
                  key={egg.id}
                  egg={egg}
                  title={seed.trim()}
                  nudge={nudge}
                  onSettled={() => setNudge(false)}
                  className="size-[min(56vw,16rem)]"
                />
              ) : (
                <Blobavatar
                  ref={face}
                  name={seeded}
                  animate="always"
                  {...opts}
                  title={`Blobavatar for ${seed}`}
                  // The hook for the one rule in `styles.css` that lets it react to a pointer.
                  className="hero-blobavatar size-[min(56vw,16rem)]"
                />
              )}
            </button>

            <div className="w-full max-w-64">
              <label htmlFor="seed" className="text-muted mb-2 block text-center text-sm">
                Type a name
              </label>
              <input
                id="seed"
                value={seed}
                onChange={(e) => {
                  setControls(
                    { name: e.target.value },
                    { limitUrlUpdates: e.target.value ? debounce(250) : undefined },
                  );
                  // Left set, it would land on the next mark's reveal and the two transforms fight.
                  setNudge(false);
                }}
                spellCheck={false}
                autoComplete="off"
                placeholder="someone"
                className={cn(
                  "bg-ink/8 placeholder:text-muted/60 w-full rounded-xl px-4 py-2.5 text-center text-lg",
                  "focus:bg-ink/12 transition-colors duration-150",
                )}
              />
            </div>
          </div>

          <div className="bg-ink/[0.03] flex flex-col gap-4 p-4 sm:p-5">
            <Segmented
              type="single"
              value={tab}
              onValueChange={(v) => v && setTab(v as Tab)}
              aria-label="What to change"
              className="w-full *:flex-1"
            >
              <SegmentedItem value="shape">Shape</SegmentedItem>
              <SegmentedItem value="expression">Expression</SegmentedItem>
              <SegmentedItem value="style">Style</SegmentedItem>
            </Segmented>

            {/* Both rosters are four rows of five, and the floor keeps Style from shrinking the card. */}
            <div className="min-h-[19.5rem]">
              {tab === "shape" && (
                <div className="grid grid-cols-5 gap-1" role="group" aria-label="Shape">
                  <Tile
                    label="auto"
                    seed={seed}
                    opts={{ ...opts, traits: undefined }}
                    selected={shape === null}
                    onClick={() => setControls({ shape: null })}
                  />
                  {SHAPES.map((s) => (
                    <Tile
                      key={s.name}
                      label={s.name}
                      seed={seed}
                      opts={{ ...opts, traits: { shape: s.at } }}
                      selected={shape?.name === s.name}
                      onClick={() => setControls({ shape: s })}
                    />
                  ))}
                </div>
              )}

              {tab === "expression" && (
                <div className="grid grid-cols-5 gap-1" role="group" aria-label="Expression">
                  {EXPRESSIONS.map((p) => (
                    <Tile
                      key={p.name}
                      label={p.name}
                      seed={seed}
                      opts={{ ...opts, expression: p.value }}
                      selected={expression.name === p.name}
                      onClick={() => pick(p)}
                    />
                  ))}
                </div>
              )}

              {tab === "style" && (
                <div className="flex flex-col gap-7 px-1 pt-3">
                  <Field label="Background">
                    <Segmented
                      type="single"
                      value={background}
                      onValueChange={(v) => v && setControls({ background: v as Background })}
                      aria-label="Background"
                      className="w-full *:flex-1"
                    >
                      {BACKGROUNDS.map((b) => (
                        <SegmentedItem key={b} value={b} className="px-1 capitalize">
                          {b}
                        </SegmentedItem>
                      ))}
                    </Segmented>
                  </Field>

                  <Field label="Hue">
                    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Hue">
                      <button
                        type="button"
                        onClick={() => setControls({ hue: null })}
                        aria-pressed={hue === null}
                        className={cn(
                          "rounded-full px-3.5 py-1.5 text-sm transition-colors",
                          hue === null ? "bg-ink text-ground" : "bg-ink/8 text-muted hover:text-ink",
                        )}
                      >
                        Auto
                      </button>
                      {HUES.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setControls({ hue: h })}
                          aria-label={`Hue ${h} degrees`}
                          aria-pressed={hue === h}
                          style={{ background: `oklch(0.72 0.15 ${h})` }}
                          className={cn(
                            "size-8 rounded-full",
                            hue === h && "ring-ink ring-offset-raised ring-2 ring-offset-3",
                          )}
                        />
                      ))}
                    </div>
                  </Field>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="code" className="mx-auto max-w-5xl scroll-mt-12 px-5 pt-28">
        <h2 className="display text-[clamp(1.875rem,4.5vw,3rem)]">Paste it in. That’s it.</h2>
        <p className="text-muted mt-3 max-w-xl text-lg leading-snug text-balance">
          The code follows whatever you picked above. No dependencies, about 4.7&nbsp;KB.
        </p>

        <div className="mt-8 grid items-start gap-8 md:grid-cols-[0.9fr_1.1fr] md:gap-10">
          <div className="flex flex-col items-start gap-4">
            <Segmented
              type="single"
              value={pm}
              onValueChange={v => v && isManager(v) && setPm(v)}
              aria-label="Install with"
            >
              {MANAGERS.map(m => (
                <SegmentedItem key={m} value={m}>
                  {m}
                </SegmentedItem>
              ))}
            </Segmented>
            <Install command={installFor(fw, pm)} />
            <p className="text-muted max-w-sm text-sm leading-relaxed">
              Every prop is optional except the name. Drop <code className="font-mono">animate</code> and
              the blobavatar renders as a single <code className="font-mono">&lt;img&gt;</code>.
            </p>
            <a href="/editor" className="text-ink text-sm underline-offset-4 hover:underline">
              Tune every trait in the editor <span aria-hidden="true">›</span>
            </a>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <div className="text-muted flex items-center justify-between gap-4 text-sm">
              <span className="font-mono text-xs">{shadcn ? SHADCN_FILE : infoFor(fw).file}</span>
              {/* Gone rather than disabled under shadcn: that item is React and the file is yours. */}
              {!shadcn && (
                <FrameworkMenu value={fw} onChange={setFw} open={picking} onOpenChange={setPicking} align="end">
                  <button
                    type="button"
                    onClick={() => setPicking(open => !open)}
                    aria-label={`Framework: ${fw}`}
                    className="bg-ink/8 text-ink hover:bg-ink/12 flex items-center gap-2 rounded-full px-3.5 py-1.5 capitalize transition-colors duration-150"
                  >
                    {fw}
                    <Caret className={cn(picking && "rotate-180")} />
                  </button>
                </FrameworkMenu>
              )}
            </div>
            <Snippet
              code={
                shadcn
                  ? shadcnSnippet(seed, background, hue, expression, shape)
                  : snippet(fw, seed, background, hue, expression, shape)
              }
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-muted text-sm">{label}</span>
      {children}
    </div>
  );
}
