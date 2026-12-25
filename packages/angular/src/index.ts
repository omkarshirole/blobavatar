/**
 * `@blobavatar/angular` — the Angular adapter.
 *
 * ```ts
 * import { Blobavatar } from "@blobavatar/angular";
 *
 * @Component({
 *   imports: [Blobavatar],
 *   template: `<blobavatar [name]="user.email" [size]="48" />`,
 * })
 * ```
 */

export { Blobavatar } from "./blobavatar.component";
export type { Animate, BlobavatarOptions, Expression } from "blobavatar/internal";
