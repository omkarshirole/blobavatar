# @blobatar/angular

## 2.10.0

## 2.9.0

### Minor Changes

- 65a5e02: Add `defs` and `paint`, so the body can be filled with a gradient, a pattern or an image instead of a flat color.
  
  ```ts
  blobavatar(user.email, {
    defs: `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
             <stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#818cf8"/>
           </linearGradient>`,
    paint: "url(#sky)",
  });
  ```
  
  `defs` is SVG markup for a `<defs>` block, emitted as given. `paint` is what the body is drawn with in place of its color, usually `url(#id)` into `defs`. A pattern can layer a base color, an image and a gradient over it.
  
  `paint` replaces what is drawn and leaves the color alone, so the eyes keep their contrast and a tinting `expression` still tints them. That is the difference from `palette: { head: "url(#id)" }`, which replaces the color, so a tinting pose has no color to mix and the paint is lost. It works in the string API, in `blobavatarUri` and in the static `<img>`, where `defs` travels inside the image, and with `animate`, where `defs` leads the inline markup and `paint` goes into `--mo-head`, so no adapter renders anything new. The README has a section on ids and on `<image>` inside an `<img>`.
  
  Blobavatars without `defs` and `paint` render byte-identically to before, and the seed to look mapping does not move: the golden fixture is untouched. The animated markup still does not depend on the expression.
  
  `@blobavatar/vue`, `@blobavatar/solid`, `@blobavatar/preact`, `@blobavatar/svelte` and `@blobavatar/angular` forward the two new props the same way they forward `palette`. They are web SVG only: `@blobavatar/react-native` has no markup to put them in, so its props omit them, as they omit `animate`, and the Flutter port does not gain them. The React Native entry is listed only because the set is versioned together.

## 2.8.0

### Minor Changes

- a592ef3: feat: add the Angular adapter — a standalone `<blobatar>` component with signal inputs and SSR support, plus a `BlobatarGaze` directive at `@blobatar/angular/gaze`
