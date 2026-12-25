/**
 * Hand-written, and the reason is the repo's TypeScript version.
 *
 * `svelte-package` generates this file from the component through `svelte2tsx`,
 * which refuses to emit declarations under TypeScript 7 — the version this
 * workspace is on. Rather than pin an older compiler inside one package to run
 * a codegen step whose entire output is the six lines below, the declaration is
 * written out. `svelte-check` still typechecks the component against it, so a
 * prop added to `Blobavatar.svelte` and not to `types.d.ts` fails the check.
 */
import type { Component } from "svelte";
import type { BlobavatarProps } from "./types";

declare const Blobavatar: Component<BlobavatarProps>;

export default Blobavatar;
