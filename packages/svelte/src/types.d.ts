import type { HTMLImgAttributes, SVGAttributes } from "svelte/elements";
import type { Animate, BlobavatarOptions } from "blobavatar/internal";

/**
 * Two rendering modes, and the props follow the mode — the same union core's
 * React component declares, for the same reason. `onload` should stop
 * type-checking the moment animation is on, because it stops firing.
 */
type StaticProps = { animate?: false } & Omit<HTMLImgAttributes, "src">;

type AnimatedProps = { animate: Animate } & Omit<
  SVGAttributes<SVGSVGElement>,
  "children" | "viewBox"
>;

export type BlobavatarProps = {
  /**
   * Who the blobavatar is for. A username, a display name, an email, a bot's
   * handle, a user id — any string, and the same string always renders the
   * same blobavatar. The only required prop.
   */
  name: string;
} & BlobavatarOptions &
  (StaticProps | AnimatedProps);
