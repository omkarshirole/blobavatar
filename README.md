# blobavatar

Deterministic geometric blobavatars from any string. No dependencies, ~4.9 KB
gzipped.

![A field of forty-odd blobavatars, no two alike, each generated from an ordinary handle like hana, tove or kasper](./docs/media/crowd.png)

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz    # npm / pnpm / yarn all work too
```

## Usage

A blobavatar always stands for somebody — a user, a bot, a team, a repo — so the
value it is generated from is that somebody's `name`: a username, a display
name, an email, a handle, an id. Any string works, and the same string always
renders the same blobavatar.

### React

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-react-2.10.0.tgz
```

```tsx
import { Blobavatar } from "@blobavatar/react";

<Blobavatar name={user.email} size={48} />;
```

Everything but `name` is optional. Remaining props land on the underlying
element, so `className`, `alt` and the rest behave as you would expect.

### Vue

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-vue-2.10.0.tgz
```

```html
<script setup>
import { Blobavatar } from "@blobavatar/vue";
</script>

<template>
  <Blobavatar name="omkar@example.com" :size="48" />
</template>
```

The same props and the same behavior as the React adapter. Anything not
declared as a prop lands on the underlying element, so `class`, `style`, `alt`
and the rest behave as you would expect.

### Svelte

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-svelte-2.10.0.tgz
```

```svelte
<script>
  import { Blobavatar } from "@blobavatar/svelte";
</script>

<Blobavatar name="omkar@example.com" size={48} />
```

Svelte 5 or newer. This package ships its component as source rather than as
built JavaScript, because a `.svelte` file only becomes renderable code inside
your own compiler — any toolchain that resolves the `svelte` export condition
handles that with no configuration, and one that does not reports an unresolved
import naming the package rather than handing your bundler a file it cannot
execute. See [ADR-0010](./docs/adr/0010-svelte-ships-source.md).

### Solid and Preact

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-solid-2.10.0.tgz     # or @blobavatar/preact
```

```tsx
import { Blobavatar } from "@blobavatar/solid";

<Blobavatar name={user.email} size={48} />;
```

The React section with the import swapped, which is the whole difference — each
is compiled by its own framework's JSX transform rather than re-using React's,
so `solid-js` reactivity and Preact's runtime both behave as they should.

### React Native and Expo

```sh
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-react-native-2.10.0.tgz
npx expo install react-native-svg          # or bun add react-native-svg
```

```tsx
import { Blobavatar } from "@blobavatar/react-native";

<Blobavatar name={user.email} size={48} />;
```

Expo needs nothing beyond that install. An Expo app is a React Native app, and
`react-native-svg` is the same library in both, so there is no `@blobavatar/expo`
and there is not going to be one.

Two differences from every other adapter, and both are the platform rather than
the package:

**`size` is required.** On the web, omitting it lets CSS size the element and
the viewBox scales to whatever the page decides. React Native has no such
fallback, so an unsized blobavatar is a blank square. Defaulting it here was the
alternative and it is the one thing an adapter may never do: a default size is
a default that changes the picture, and the core is the only place a default is
written down.

**There is no `animate`.** Blobavatar's idle motion is a stylesheet: `motion.css`,
a root class, and a dozen seeded custom properties the CSS reads. React Native
has none of the three. The prop is absent from the type rather than accepted and
ignored, so passing it is a compile error instead of a blobavatar that silently
sits still.

`expression` does work, in full. A static pose bakes into the geometry, which is
why it survives here for the same reason it survives in the string API. What is
missing is only the *morph* between poses, which was always the part that needed
CSS.

Everything else is the same: same names, same options, same blobavatar. Anything
not declared as a prop lands on the underlying `<Svg>`. `title` becomes the
accessibility label rather than a `<title>` element, because `react-native-svg`
has none. Without one the tree is hidden from screen readers, which is the
same call `aria-hidden` makes on the web.

### Flutter and Dart

```sh
flutter pub add 'blobavatar:{"git":{"url":"https://github.com/omkarshirole/blobavatar.git","path":"packages/flutter"}}'
```

```dart
import 'package:blobavatar/flutter.dart';

AnimatedBlobavatar(
  name: user.email,
  size: 64,
  animation: BlobavatarAnimation.always,
  options: const BlobavatarOptions(
    background: Backdrop.squircle,
    expression: happy,
  ),
)
```

The official Dart/Flutter SDK lives in
[`packages/flutter`](./packages/flutter). It ports the generation-2 core
rather than calling into JavaScript, renders native Canvas paths, and includes
static and animated widgets. Its checked-in reference vectors pin blobavatar
`2.4.0`; the seed-to-look mapping is unchanged. See the package README for
parity evidence, supported platforms, reduced-motion behavior, and the pure
Dart calculation API.

### shadcn/ui

The registry serves shadcn's `Avatar` with a blobavatar as the fallback for a
missing profile image:

```sh
npx shadcn@latest registry add @blobavatar=https://omkarshirole.github.io/blobavatar/r/{name}.json
npx shadcn@latest add @blobavatar/avatar
```

Or straight from this repository, without registering anything:

```sh
npx shadcn@latest add omkarshirole/blobavatar/avatar
```

That reads `main`, so it is the current composition rather than the last
released one. Both forms copy the same file.

```tsx
import { Blobavatar } from "@/components/ui/blobavatar";

<Blobavatar name={user.email} src={user.avatarUrl} />;
```

That `Blobavatar` is not the adapter's — it takes a `src` alongside the `name`,
and everything the adapter takes goes in a `blobavatar` prop. A project using both
imports one of them under another name.

It is also all that gets copied into your project: the composition, which you
own and edit. The generator stays in `blobavatar` and `@blobavatar/react`, installed
as ordinary dependencies — a copied-in generator would be pinned to whichever
generation you took it from, and the whole point is that a name renders the same
picture everywhere.

Nine more items are interface built out of that avatar, each one a composition
you own after installing it:

```sh
npx shadcn@latest add @blobavatar/presence-avatar
npx shadcn@latest add @blobavatar/avatar-stack
npx shadcn@latest add @blobavatar/profile-card
npx shadcn@latest add @blobavatar/avatar-picker
npx shadcn@latest add @blobavatar/agent-list
npx shadcn@latest add @blobavatar/user-table
npx shadcn@latest add @blobavatar/password-field
npx shadcn@latest add @blobavatar/group-chat
npx shadcn@latest add @blobavatar/testimonial-wall
```

`presence-avatar` is a face with a presence dot and an unread badge, animated,
plus a thinking state that adds a three-dot loading indicator. `avatar-stack` is a
group of people overlapped, with the rest as a count. `profile-card` is a person
with a cover in their own colour and a follow button the face reacts to.
`avatar-picker` lets someone change their face's shape, colour and expression.
`agent-list` is the aside an agent runner needs,
built on it. `user-table` is a table of people with a static blobavatar per row.
`password-field` is a password input with a face that watches the caret while
you type and goes sleepy when you reveal what you typed, which is the one item
built on `blobavatar/gaze`. `group-chat` is a thread with consecutive messages
grouped under one face. `testimonial-wall` is rows of people drifting past, each
one opening their quote. All nine are rendered, with the command that installs
each, at [omkarshirole.github.io/blobavatar/components](https://omkarshirole.github.io/blobavatar/components).

### Anywhere else

`blobavatar()` returns SVG markup as a string, and `blobavatarUri()` wraps it in a
`data:` URI for `<img src>` or `background-image`:

```ts
import { blobavatar } from "blobavatar";
import { blobavatarUri } from "blobavatar/uri";

blobavatar("omkar@example.com"); // '<svg xmlns="..." viewBox="0 0 100 100">…'

el.style.backgroundImage = `url("${blobavatarUri(user.id)}")`;
```

The main entry also carries the palette and trait utilities. If all you do is
render, import the renderer on its own and save about a kilobyte:

```ts
import { blobavatar } from "blobavatar/blob";
```

### Configuring

Options are the same across every adapter and the string API. `background`, `hue`
and `tone` cover the common cases; `traits` pins any individual axis as the 0–1
position the hash would otherwise have produced:

```tsx
<Blobavatar name={user.email} background="circle" hue={210} size={48} />;

// Always a sun with wide eyes — colour and everything else still per name.
blobavatar(user.email, { traits: { shape: 0.95, "eye.ratio": 0 } });

// Past 1 are nine shapes no name draws by itself: heart 1.05, star 1.15,
// flower 1.25, diamond 1.35, bear 1.45, ghost 1.55,
// cat 1.65, bunny 1.75, apple 1.85.
blobavatar(user.email, { traits: { shape: 1.05 } });
```

Keys you leave out still come from the name — lock the two things that carry
your brand, and every user still gets their own creature. Pin everything and the
name stops mattering, which is how you build one fixed blobavatar.

Every value those options take, and what each one draws:

![The ten silhouettes names draw, from round and organic through capsule and triangle, and nine you pick: heart, star, flower, diamond, bear, ghost, cat, bunny and apple; the eight hue stops from 12 to 320 degrees; the twenty expressions from idle through happy, sad and mad to laughing, dizzy and pleading; the four backgrounds none, squircle, circle and square](./docs/media/sheet.png)

### Animation and expressions

Both are opt-in. `animate` idles the blobavatar — breathe, bob, blink, glance —
and expressions are imported as values so you ship only the poses you use:

```tsx
import { Blobavatar } from "@blobavatar/react";
import { happy } from "blobavatar/expression";
import "blobavatar/motion.css"; // required — nothing animates without it

<Blobavatar name={user.email} animate="hover" expression={happy} size={64} />;
```

The same props work in every adapter — only the component import changes.
The one exception is React Native, which has no `animate`. See that section above.

The eyes can also follow the cursor. That layer is the one piece of the motion
system that needs JavaScript, so it is a separate entry point and a second
stylesheet you opt into:

```tsx
import { useGaze } from "@blobavatar/react/gaze";
import "blobavatar/gaze.css";

const { ref } = useGaze({ travel: 3, lookAt: "pointer" });
<Blobavatar ref={ref} name={user.email} animate="always" size={200} />;
```

Every adapter has it, under the shape its framework reaches an element with —
same options, same targets, same layer:

```tsx
useGaze({ travel: 3, lookAt: "pointer" })          // React    → ref
useGaze({ travel: 3, lookAt: "pointer" })          // Preact   → elementRef
useGaze(blobRef, { travel: 3, target: "pointer" }) // Vue      → takes your ref
createGaze({ travel: 3, target: "pointer" })       // Solid    → is the ref
gaze({ travel: 3, target: "pointer" })             // Svelte   → {@attach}
```

Each package's README has the two-line integration. Anywhere else, `gaze(svgEl)`
is the same thing without the binding.

`npx shadcn@latest add @blobavatar/password-field` is a worked example of it.

### Coming from `blobavatar/react` or `blobavatar/vue`

Those subpaths still work and render exactly the same component — the packages
above re-export them. They are deprecated and go in v3. Move whenever it suits
you:

```sh
npx https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-codemod-0.1.0.tgz .
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-react-2.10.0.tgz   # and/or @blobavatar/vue
```

`animate` changes the rendering mode: a static blobavatar is a single `<img>`, an
animated one is inline SVG. Use `"hover"` in a grid and `"always"` for the
single-blobavatar case. Motion respects `prefers-reduced-motion`.

## Over HTTP

A URL that renders one, once you have [deployed the endpoint](#deploy-your-own).
Swap `your-worker.workers.dev` for the address you get:

```html
<img src="https://your-worker.workers.dev/avatar/omkar?size=48" width="48" height="48" alt="">
```

The path segment is the name, percent-encoded, and the query string is the
options under the names the library gives them — `size` (or `s`), `background`,
`hue`, `tone`, `expression`, `title`, `gen`:

```
https://your-worker.workers.dev/avatar/omkar%40example.com?size=64&background=squircle
https://your-worker.workers.dev/avatar/team-rocket?expression=smug
```

Gravatar's `d`, `f` and `r` are accepted and ignored, so an existing Gravatar
URL becomes a blobavatar by changing the host and nothing else:

```diff
- https://www.gravatar.com/avatar/<hash>?s=200&d=identicon
+ https://your-worker.workers.dev/avatar/<hash>?s=200&d=identicon
```

The hash is used as the name. It is one-way, so the email cannot be recovered —
but it is itself derived from the email, so each person still gets one stable
blobavatar of their own. It will not be the same one `/avatar/<email>` gives:
pick one scheme per application.

`gen` picks the shape vocabulary. Silhouettes a name can draw cannot be added
without reshuffling existing ones — the thresholds partition a single range — so
they arrive as a new **generation** instead:

| | silhouettes |
| --- | --- |
| `gen=1` | round, organic, boxy, nub, cloud, sun |
| `gen=2` | …and capsule, triangle, hexagon, droplet |

Heart, star, flower, diamond, bear, ghost, cat, bunny and apple sit outside this:
no name draws them, you pick one with `traits.shape`, so adding them moved nobody's face.

An unversioned URL follows the current package major and now renders gen 2.
Pin `?gen=1` on existing URLs that must keep the original six shapes:

```
https://your-worker.workers.dev/avatar/omkar?gen=1
https://your-worker.workers.dev/avatar/omkar?gen=2
```

A generation that has appeared in a URL keeps answering. The list only ever
grows: `gen=1` will not be retired, redirected to a newer vocabulary, or
answered with a placeholder, because a URL that renders someone's face is
usually written down somewhere its author no longer controls. That is what
naming a generation buys, and it is why a pinned URL earns a year-long
immutable cache rather than a day — it cannot come back different. The cost
falls on the endpoint, which depends on every frozen package major it still
serves; the library itself carries only the current one.

`GET /avatar/` returns the whole parameter list as plain text, which is the
reference this section is a summary of.

### Deploy your own

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/omkarshirole/blobavatar/tree/main/apps/api)

There is no hosted endpoint: the site is static, on GitHub Pages. The button clones
[`apps/api`](./apps/api) into your GitHub or GitLab account and deploys it to
your Cloudflare account — no configuration, no card, about a minute — and you
get:

```
https://blobavatar-api.<your-subdomain>.workers.dev/avatar/<name>
```

Attach your own hostname afterwards in the Cloudflare dashboard, or as a
`routes` entry in `wrangler.jsonc`, and every push to your clone redeploys.

It stays inside the Workers free plan for anything short of real scale:
100,000 requests a day, and a blobavatar costs 12µs of CPU against the 10ms
allowed per request and 357 gzipped bytes to send. There is no database, no
bucket and no state — the avatar is a pure function of the URL, which is also
why every cache between you and it does the actual work.

**[Full docs — options table, guarantees, and how it works →](./packages/blobavatar/README.md)**

## Workspace

| Path                | What it is                                                        |
| ------------------- | ----------------------------------------------------------------- |
| `packages/blobavatar` | The library. [Docs here](./packages/blobavatar/README.md).          |
| `packages/cli`      | The terminal surface, published as `@blobavatar/cli`.               |
| `apps/api`          | The HTTP endpoint, deployable on its own. Serves `/avatar/<name>`. |
| `apps/site`         | The landing page, deployed to GitHub Pages on every push to `main`. |
| `apps/demo`         | The tuning grid — the internal design tool, not a demo.           |

```sh
bun install
bun dev        # tuning grid   → localhost:3001
bun site       # landing page  → localhost:3000
bun api        # the endpoint  → localhost:8787/avatar/omkar
bun test       # library tests
bun run check  # tests + size budgets
bun run media  # redraw the README images (needs Chrome + ImageMagick)
```

[`CONTEXT.md`](./CONTEXT.md) is the glossary — worth two minutes before changing
anything, since `shape` and the `name`/`seed` split mean specific and
easily-confused things here. Architectural decisions live in [`docs/adr/`](./docs/adr/).

## Contribute

Everyone is welcome to build this with us:

- **Found a bug or have an idea?** [Open an issue](https://github.com/omkarshirole/blobavatar/issues/new).
- **Want to change something?** Fork the repo, run `bun install`, make the
  change, check it with `bun run test`, and open a pull request. For anything
  larger than a fix, open an issue first.
- **Have a question, or something you built to show?**
  [Start a discussion](https://github.com/omkarshirole/blobavatar/discussions).
- **Want to support the work?** [Sponsor it on GitHub](https://github.com/sponsors/omkarshirole).

## Credit and license

blobavatar is maintained by [Omkar Shirole](https://github.com/omkarshirole). It
is based on [blobatar](https://github.com/Alain00/blobatar) by Alain; the
generator, the adapters and most of this documentation started there. The
Dart/Flutter port was written by 404khai.

[MIT](./LICENSE), like the original.
