# @blobavatar/react

React adapter for [blobavatar](https://github.com/omkarshirole/blobavatar) — deterministic
geometric avatars generated from any string.

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-react-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz
```

`blobavatar` is a peer dependency: the adapter carries no renderer of its own.

```tsx
import { Blobavatar } from "@blobavatar/react";

<Blobavatar name={user.email} size={48} />
```

Animated blobavatars need the stylesheet, and render as inline SVG rather than an
`<img>` — `:hover` never fires inside an `<img>`, so the two modes cannot be
combined:

```tsx
import "blobavatar/motion.css";

<Blobavatar name={user.email} animate="hover" />
```

Full option reference lives in the [main README](https://github.com/omkarshirole/blobavatar#readme).

## Following the pointer

The eyes can track the cursor. That layer is the one part of the motion system
that needs JavaScript, so it is a separate subpath and costs nothing unless you
import it:

```tsx
import { Blobavatar } from "@blobavatar/react";
import { useGaze } from "@blobavatar/react/gaze";
import "blobavatar/motion.css";
import "blobavatar/gaze.css"; // required — the eyes hold still without it

const { ref } = useGaze({ travel: 3 });
<Blobavatar ref={ref} name={user.email} animate="always" size={200} />;
```

`travel` is the excursion, and it is what opts a blobavatar into the layer:
`--mo-track-travel` starts at `0px`, so a page with the stylesheet loaded and
the excursion set nowhere has a driver running and no eyes moving. It is in
viewBox units — the blobavatar is 100 across, so `3` is 3% of the face — and
about 1.5 to 4 reads well.

Leave it out and the stylesheet owns it instead, which is the better route for a
whole field of blobavatars, since the property inherits, or for anything
responsive:

```css
.hero .mo-eyes { --mo-track-travel: 3px; }
```

Pick one, not both. A rule like that one wins over `travel`, not the other way
round: the hook writes the property inline on the `<svg>` and the eyes inherit
it from there, and a declaration on the element itself always beats an inherited
value however that value was written. Set both and the rule is what you get,
silently, and the symptom is a face that renders perfectly and never moves.
There is no default, so the two never collide unless you opt into both.

A blobavatar looks at nothing until it is aimed, `"pointer"` included. Where that
never changes, say so in the options and there is nothing else to write:

```tsx
const { ref } = useGaze({ travel: 3, lookAt: "pointer" });
```

`lookAt` is also handed back for aiming that does change, and both take the same
things: a point in client coordinates, an element (`lookAt(button.current)`),
`"pointer"` for the cursor, `"rest"` to park the eyes in the middle without
resuming it, or `null` for nothing, which gives the blobavatar its idle glance
back. The option is re-applied whenever it changes and the function wins in
between, so a component can declare its usual target and still aim by hand.
`lookAt` and `remeasure` are stable across renders. `useGaze({ settle, snap })`
tunes the pursuit.

Nothing attaches under `prefers-reduced-motion` or without a fine pointer, and
both are watched rather than sampled once. This is a large-size effect: on a
40px avatar it is a fraction of a pixel, and it earns its place on the one big
blobavatar a page is about.

## With shadcn/ui

There is a registry item that composes this adapter with shadcn's `Avatar`,
falling back to a blobavatar when a user has no profile image:

```sh
npx shadcn@latest registry add @blobavatar=https://omkarshirole.github.io/blobavatar/r/{name}.json
npx shadcn@latest add @blobavatar/avatar
```

```tsx
import { Blobavatar } from "@/components/ui/blobavatar";

<Blobavatar name={user.email} src={user.avatarUrl} />;
```

That `Blobavatar` is the wrapper, not this one — it takes a `src` alongside the
`name`, and every option above goes in a `blobavatar` prop. `shadcn add` installs
this package for it, so a project using both imports one of the two under
another name.

## Versioning

Every package in the set publishes the same version, and the major names the
**generation** — the frozen seed-to-look mapping. `@blobavatar/react@2` renders
gen2, exactly as `blobavatar@2` does. Upgrading a major is the opt-in to your
users' avatars changing, so the peer range on `blobavatar` is an exact major
rather than `^`: a mixed pair is not a version skew, it is the wrong picture.

## Coming from `blobavatar/react`

`blobavatar/react` still exists and still works. This package re-exports it, so the
two are the same component rather than two copies and cannot drift. That subpath
is deprecated and is removed in v3 — there is no hurry, and no risk in waiting.

```sh
npx https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-codemod-0.1.0.tgz .
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-react-2.10.0.tgz
```

The codemod rewrites every `blobavatar/react` specifier it finds, in imports,
`require`, dynamic `import()` and prose, and is safe to run twice. It does not
install anything; that command is yours.
