/**
 * Overlapping faces for the people on a thing, with the rest as a count.
 *
 * Every face sits on its own disc, because a transparent one would show the
 * neighbour it overlaps through the gaps around its silhouette.
 */
"use client";

import { Blobavatar } from "@blobavatar/react";
import type { BlobavatarOptions } from "blobavatar";
import { cn } from "@/lib/utils";

export type AvatarStackProps = {
  /** Seeds, in the order they are drawn. */
  names: string[];
  /** Faces shown before the rest become a "+N". */
  max?: number;
  /** People to count who are not in `names`, when only some were loaded. */
  extra?: number;
  /** Accessible name. Defaults to the list of names and the count. */
  label?: string;
  /** Generator options, applied to every face. */
  blobavatar?: BlobavatarOptions;
  /** Resize the discs with `*:size-7`; the ring colour is `*:ring-card`. */
  className?: string;
};

export function AvatarStack({
  names,
  max = 4,
  extra = 0,
  label,
  blobavatar,
  className,
}: AvatarStackProps) {
  const shown = names.slice(0, Math.max(0, max));
  const rest = names.length - shown.length + extra;

  return (
    <div
      role="img"
      aria-label={label ?? names.join(", ") + (extra ? ` and ${extra} more` : "")}
      className={cn("*:ring-background flex items-center *:size-10", className)}
    >
      {shown.map((name, i) => (
        <span
          key={`${name}-${i}`}
          title={name}
          className="-ml-2 shrink-0 rounded-full ring-2 transition-transform duration-200 first:ml-0 hover:-translate-y-1 motion-reduce:hover:translate-y-0"
        >
          <Blobavatar name={name} background="circle" {...blobavatar} alt="" className="size-full" />
        </span>
      ))}
      {rest > 0 ? (
        <span className="bg-accent text-muted-foreground -ml-2 grid shrink-0 place-items-center rounded-full font-mono text-[0.65rem] ring-2 first:ml-0">
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
