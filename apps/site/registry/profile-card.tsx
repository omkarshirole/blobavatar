/**
 * A person as a card: a cover in their own colour, their face, and a follow
 * button the face reacts to.
 *
 * The cover is not a prop. It is read from the same name as the face, so a
 * list of these is colourful without anyone choosing or storing a colour.
 */
"use client";

import { useState } from "react";
import { Blobavatar } from "@blobavatar/react";
import { palette, traits, type BlobavatarOptions } from "blobavatar";
import { love } from "blobavatar/expression";
import { cn } from "@/lib/utils";

export type ProfileCardProps = {
  /** The seed. Same name, same face and same cover. */
  name: string;
  /** What to print, when it is not the seed. */
  displayName?: string;
  /** Without the "@". */
  handle?: string;
  bio?: string;
  stats?: { label: string; value: string | number }[];
  /** Pass this to control the button, with `onFollowingChange`. */
  following?: boolean;
  defaultFollowing?: boolean;
  onFollowingChange?: (following: boolean) => void;
  /** Generator options for the face, which the cover follows. */
  blobavatar?: BlobavatarOptions;
  className?: string;
};

/** The body colour the generator gives this name under these options. */
function colourOf(name: string, options: BlobavatarOptions = {}) {
  const t = traits(name, options.normalize ?? true, options.traits);
  return (
    options.palette?.head ??
    palette(options.hue ?? t.num("hue", 0, 360), options.contrast ?? true, options.tone ?? t("tone")).head
  );
}

export function ProfileCard({
  name,
  displayName = name,
  handle,
  bio,
  stats = [],
  following,
  defaultFollowing = false,
  onFollowingChange,
  blobavatar,
  className,
}: ProfileCardProps) {
  const [inner, setInner] = useState(defaultFollowing);
  const isFollowing = following ?? inner;

  return (
    <article
      className={cn(
        "bg-card text-card-foreground border-border w-full max-w-sm overflow-hidden rounded-3xl border",
        className,
      )}
    >
      <div aria-hidden="true" className="h-24 opacity-60" style={{ background: colourOf(name, blobavatar) }} />
      <div className="px-6 pb-6">
        <div className="-mt-12 flex items-end justify-between">
          {/* Decorative: the heading below says who this is. */}
          <span aria-hidden="true" className="bg-card relative size-24 rounded-full">
            <Blobavatar
              name={name}
              {...blobavatar}
              animate="always"
              expression={isFollowing ? love : blobavatar?.expression}
              className="size-full"
            />
          </span>
          <button
            type="button"
            onClick={() => {
              setInner(!isFollowing);
              onFollowingChange?.(!isFollowing);
            }}
            className={cn(
              "focus-visible:outline-primary min-h-10 rounded-full px-5 text-sm font-medium transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97]",
              isFollowing ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground",
            )}
          >
            {isFollowing ? "Following" : "Follow"}
            <span className="sr-only"> {displayName}</span>
          </button>
        </div>
        <h3 className="mt-3 text-lg font-semibold break-words">{displayName}</h3>
        {handle ? <p className="text-muted-foreground text-sm">@{handle}</p> : null}
        {bio ? <p className="mt-3 text-sm leading-relaxed">{bio}</p> : null}
        {stats.length > 0 ? (
          <dl className="border-border mt-5 flex flex-wrap gap-6 border-t pt-4">
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-muted-foreground text-xs">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </article>
  );
}
