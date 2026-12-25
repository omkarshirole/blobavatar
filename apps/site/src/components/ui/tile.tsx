import { Blobavatar } from "@blobavatar/react";
import type { BlobavatarOptions } from "blobavatar";
import { cn } from "@/lib/utils";

/**
 * One option, shown rather than named: the current blobavatar wearing it.
 *
 * Still `<img>`s, deliberately. Twenty live SVG trees would compete with the
 * one blobavatar that is supposed to be moving.
 */
export function Tile({
  label,
  seed,
  opts,
  selected,
  labelled = true,
  onClick,
}: {
  label: string;
  seed: string;
  opts?: BlobavatarOptions;
  selected: boolean;
  /** Off where there is no room for a word; the name moves to `aria-label`. */
  labelled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={labelled ? undefined : label}
      title={labelled ? undefined : label}
      className={cn(
        "flex min-w-0 flex-col items-center gap-1 rounded-xl transition-colors duration-150",
        labelled ? "py-2" : "p-1",
        selected ? "bg-ink/12" : "hover:bg-ink/6",
      )}
    >
      <Blobavatar name={seed || " "} {...opts} alt="" className={labelled ? "size-11" : "size-full"} />
      {labelled && (
        <span className={cn("text-[0.6875rem] capitalize", selected ? "text-ink" : "text-muted")}>
          {label}
        </span>
      )}
    </button>
  );
}
