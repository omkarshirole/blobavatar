import { SiteFooter } from "./SiteNav";

const FACTS = [
  ["4.7 KB", "gzipped, everything it needs to draw"],
  ["0", "dependencies"],
  ["16", "shapes, 20 expressions"],
  ["4.5:1", "eye contrast at every hue"],
];

export function Close() {
  return (
    <section className="defer-offscreen mx-auto max-w-5xl px-5 pt-16 pb-12">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-4">
        {FACTS.map(([value, label]) => (
          <div key={label}>
            <div className="display text-4xl sm:text-5xl">{value}</div>
            <div className="text-muted mt-2 max-w-40 text-sm leading-snug">{label}</div>
          </div>
        ))}
      </div>
      <SiteFooter />
    </section>
  );
}
