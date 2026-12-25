import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cn } from "@/lib/utils";

/**
 * A single-select segmented control, in shadcn's idiom over Radix's
 * ToggleGroup.
 *
 * Single-select rather than shadcn's default multi: every axis it drives here
 * (variant, background) is exclusive, and Radix's `type="single"` is what makes
 * arrow keys move between options rather than tab-stopping on each.
 */
function Segmented({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & { type: "single" }) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn("bg-ink/8 inline-flex items-center rounded-full p-0.5", className)}
      {...props}
    />
  );
}

function SegmentedItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      className={cn(
        "text-muted rounded-full px-4 py-1.5 text-sm",
        "transition-colors duration-150",
        "hover:text-ink data-[state=on]:bg-ink/18 data-[state=on]:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export { Segmented, SegmentedItem };
