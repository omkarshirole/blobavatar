# @blobavatar/angular

Angular adapter for [blobavatar](https://github.com/omkarshirole/blobavatar) — deterministic
geometric avatars generated from any string. A standalone, signal-input component
for Angular 17.3 and later, SSR-safe.

## Installation

```sh
npm install https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-angular-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz
# or
bun add https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-angular-2.10.0.tgz https://github.com/omkarshirole/blobavatar/releases/download/v2.10.0/blobavatar-2.10.0.tgz
```

`blobavatar` is a peer dependency: the adapter carries no renderer of its own.

## Usage

```ts
import { Component } from "@angular/core";
import { Blobavatar } from "@blobavatar/angular";

@Component({
  selector: "app-user",
  imports: [Blobavatar],
  template: `<blobavatar [name]="user.email" [size]="48" />`,
})
export class UserComponent {
  user = { email: "user@example.com" };
}
```

The inputs are core's options, under the same names every adapter uses —
`name` (required), `size`, `background`, `backgroundColor`, `palette`, `defs`, `paint`, `hue`, `tone`, `traits`,
`normalize`, `contrast`, `title`, `expression`, `animate` — plus `alt` for the
static `<img>`. Full reference in the [main README](https://github.com/omkarshirole/blobavatar#readme).

`class` and `style` written on `<blobavatar>` land on the host element, which
wraps the `<img>` or `<svg>` the component renders.

## Animation and expressions

Animated blobavatars render as inline SVG rather than an `<img>`, and need the
stylesheet in your global styles:

```css
@import "blobavatar/motion.css";
```

```html
<blobavatar [name]="user.email" animate="hover" />
<blobavatar [name]="user.email" animate="always" [expression]="happy" />
```

Expressions are imported from core, so only the ones you use are bundled:

```ts
import { happy } from "blobavatar/expression";
```

## Following the pointer

The eyes can track the cursor. That layer is the one part of the motion system
that needs JavaScript, so it is a separate entry point and costs nothing unless
you import it:

```ts
import { Blobavatar } from "@blobavatar/angular";
import { BlobavatarGaze } from "@blobavatar/angular/gaze";

@Component({
  imports: [Blobavatar, BlobavatarGaze],
  template: `<blobavatar [name]="user.email" animate="always" gaze="pointer" [gazeTravel]="3" [size]="96" />`,
})
```

```css
@import "blobavatar/motion.css";
@import "blobavatar/gaze.css"; /* required — the eyes hold still without it */
```

`gazeTravel` is the excursion in viewBox units (about 1.5 to 4 reads well), and
it is what opts a blobavatar into the layer: without it, or a CSS rule setting
`--mo-track-travel`, the driver runs and the eyes do not move.

`gaze` takes any target the core driver does — `"pointer"`, `"rest"`, an
element, a `{ x, y }` point, or `null`. A bare `gaze` attribute leaves the aiming
to you:

```html
<blobavatar name="ori" animate="always" gaze [gazeTravel]="3" #g="blobavatarGaze" />
<input (focus)="g.lookAt($any($event.target))" (blur)="g.lookAt('rest')" />
```

## Server-side rendering

The component renders on the server with no extra setup, and opts itself out of
hydration (`ngSkipHydration`): the browser re-renders each blobavatar instead of
adopting the server's markup, which for an animated one is built differently on
each side. The server's output is the same blobavatar either way.

## License

MIT
