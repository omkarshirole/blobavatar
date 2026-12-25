/**
 * Rows of people drifting past, each one opening what they said.
 *
 * No photos to collect: the face comes from the name. The rows stop under the
 * pointer and for the keyboard, and with reduced motion they do not move at all
 * and wrap instead, so everybody is still reachable.
 */
"use client";

import { useRef, useState } from "react";
import { Blobavatar } from "@blobavatar/react";
import type { BlobavatarOptions } from "blobavatar";
import { happy } from "blobavatar/expression";
import { cn } from "@/lib/utils";

export type Testimonial = {
  /** Printed, and the seed for the face. */
  name: string;
  role?: string;
  quote: string;
};

export type TestimonialWallProps = {
  testimonials: Testimonial[];
  rows?: number;
  /** Generator options, applied to every face. */
  blobavatar?: BlobavatarOptions;
  className?: string;
};

/** One copy scrolls away while the other three cover the row. */
const COPIES = [0, 1, 2, 3];

export function TestimonialWall({ testimonials, rows = 3, blobavatar, className }: TestimonialWallProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Testimonial>();

  const lines = Array.from({ length: rows }, (_, r) => testimonials.filter((_, i) => i % rows === r));

  return (
    <div className={cn("border-border relative w-full border-y py-10", className)}>
      <style>{"@keyframes testimonial-wall { to { transform: translateX(-25%) } }"}</style>
      <div
        aria-hidden="true"
        className="text-foreground absolute inset-0 opacity-10"
        style={{
          background: "repeating-linear-gradient(315deg, currentColor 0 1px, transparent 0 50%) 0 0 / 10px 10px",
        }}
      />

      <div
        className="relative flex flex-col gap-5 motion-reduce:px-[12%]"
        style={{ maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)" }}
      >
        {lines.map((line, r) => (
          <div
            key={r}
            className="overflow-hidden py-1"
            // Tabbing to a face off the edge scrolls this box; put it back.
            onBlur={e => (e.currentTarget.scrollLeft = 0)}
          >
            <div
              className="flex w-max animate-[testimonial-wall_40s_linear_infinite] hover:[animation-play-state:paused] has-[:focus-visible]:animate-none motion-reduce:w-auto motion-reduce:animate-none"
              style={{ animationDirection: r % 2 ? "reverse" : "normal" }}
            >
              {COPIES.map(copy => (
                <ul
                  key={copy}
                  aria-hidden={copy > 0}
                  className={cn(
                    "flex gap-4 pr-4 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0",
                    copy > 0 && "motion-reduce:hidden",
                  )}
                >
                  {line.map((person, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        aria-haspopup="dialog"
                        tabIndex={copy > 0 ? -1 : undefined}
                        onClick={() => {
                          setOpen(person);
                          dialog.current?.showModal();
                        }}
                        className="bg-card text-card-foreground border-border hover:border-primary focus-visible:outline-primary flex cursor-pointer items-center gap-3 rounded-full border p-1.5 pr-6 text-left whitespace-nowrap transition duration-150 hover:scale-[1.03] focus-visible:outline-2 focus-visible:-outline-offset-2 active:scale-[0.97] motion-reduce:transform-none"
                      >
                        <Blobavatar name={person.name} background="circle" {...blobavatar} alt="" className="size-12" />
                        <span className="flex flex-col leading-tight">
                          <span className="text-sm font-semibold">{person.name}</span>
                          <span className="text-muted-foreground text-xs">{person.role}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* A native modal: Escape, the focus trap and giving focus back are the browser's. */}
      <dialog
        ref={dialog}
        aria-label={open && `What ${open.name} said`}
        onClick={e => e.target === e.currentTarget && e.currentTarget.close()}
        className="bg-card text-card-foreground border-border m-auto w-[calc(100%-2rem)] max-w-lg scale-95 rounded-3xl border p-0 opacity-0 shadow-2xl transition duration-200 ease-out backdrop:bg-black/40 backdrop:backdrop-blur-md open:scale-100 open:opacity-100 motion-reduce:transition-none starting:open:scale-95 starting:open:opacity-0"
      >
        <div className="relative px-8 pt-14 pb-10 text-center">
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-primary absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full focus-visible:outline-2"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="m3 3 10 10M13 3 3 13" />
            </svg>
          </button>
          {open ? (
            <figure>
              <blockquote className="text-xl leading-relaxed font-medium">“{open.quote}”</blockquote>
              <figcaption className="mt-8 flex items-center justify-center gap-3 text-left">
                <Blobavatar
                  key={open.name}
                  name={open.name}
                  {...blobavatar}
                  animate="always"
                  expression={happy}
                  aria-hidden="true"
                  className="size-14"
                />
                <span className="flex flex-col leading-tight">
                  <span className="font-semibold">{open.name}</span>
                  <span className="text-muted-foreground text-sm">{open.role}</span>
                </span>
              </figcaption>
            </figure>
          ) : null}
        </div>
      </dialog>
    </div>
  );
}
