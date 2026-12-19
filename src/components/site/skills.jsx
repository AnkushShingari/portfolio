import { useState } from "react";
import { skills } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal, SectionLabel, SplitText } from "./primitives";
const C = 300;
const rings = {
  Interface: { r: 95, offset: -54 },
  Platform: { r: 172, offset: -45 },
  Systems: { r: 248, offset: -90 },
};
const nodes = skills.map((skill, index) => {
  const group = skills.filter((s) => s.group === skill.group);
  const ring = rings[skill.group];
  const angle = ring.offset + (360 / group.length) * group.indexOf(skill);
  const rad = (angle * Math.PI) / 180;
  return { ...skill, index, angle, x: C + ring.r * Math.cos(rad), y: C + ring.r * Math.sin(rad) };
});
const edges = nodes.flatMap((a) =>
  a.links
    .filter((id) => a.id < id)
    .flatMap((id) => {
      const b = nodes.find((n) => n.id === id);
      return b ? [{ a, b }] : [];
    }),
);
function labelProps(n) {
  const rad = (n.angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  if (Math.abs(cos) < 0.3) {
    return { x: n.x, y: n.y + (sin < 0 ? -16 : 24), textAnchor: "middle" };
  }
  return { x: n.x + (cos > 0 ? 14 : -14), y: n.y + 4, textAnchor: cos > 0 ? "start" : "end" };
}
export function Skills() {
  const [activeId, setActiveId] = useState("react");
  const active = nodes.find((n) => n.id === activeId) ?? nodes[0];
  if (!active) return null;
  const related = new Set(active.links);
  return (
    <section id="stack" className="shell border-t border-border py-24 md:py-40">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-3">
          <SectionLabel index="02" label="Stack" />
        </div>
        <h2 className="text-[length:clamp(2.5rem,calc(var(--vw)*7),7rem)] leading-[0.92] font-medium tracking-[-0.045em] md:col-span-9">
          <SplitText text="Eleven tools," />
          <SplitText text="one *connected* practice." delay={120} />
        </h2>
      </div>

      <div className="mt-16 grid gap-12 md:mt-28 lg:grid-cols-12 lg:items-start">
        {/* Constellation: rings are disciplines, lines are what each tool is used with */}
        <Reveal className="mx-auto w-full max-w-xl lg:sticky lg:top-24 lg:order-2 lg:col-span-7 lg:max-w-none">
          <svg
            viewBox="0 0 600 600"
            className="w-full"
            role="img"
            aria-label={`Diagram of how ${active.name} connects to the rest of the stack`}
          >
            {Object.keys(rings).map((group) => (
              <g key={group}>
                <circle
                  cx={C}
                  cy={C}
                  r={rings[group].r}
                  fill="none"
                  strokeDasharray={group === active.group ? "0" : "2 6"}
                  className={cn(
                    "transition-[stroke] duration-500",
                    group === active.group ? "stroke-foreground/50" : "stroke-foreground/20",
                  )}
                />
                <text
                  x={C + rings[group].r * Math.cos(-Math.PI / 9) + 9}
                  y={C + rings[group].r * Math.sin(-Math.PI / 9)}
                  className={cn(
                    "label-mono text-[9px] transition-[fill] duration-500 max-sm:hidden",
                    group === active.group ? "fill-signal" : "fill-muted-foreground/70",
                  )}
                >
                  {group}
                </text>
              </g>
            ))}

            {edges.map(({ a, b }) => {
              const on =
                (a.id === active.id && related.has(b.id)) ||
                (b.id === active.id && related.has(a.id)) ||
                (a.id === active.id && b.links.includes(a.id)) ||
                (b.id === active.id && a.links.includes(b.id));
              return (
                <line
                  key={`${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className={cn(
                    "transition-[stroke,stroke-width] duration-500",
                    on ? "stroke-signal" : "stroke-foreground/10",
                  )}
                  strokeWidth={on ? 1.25 : 1}
                />
              );
            })}

            <text
              x={C}
              y={C + 20}
              textAnchor="middle"
              className="fill-foreground font-serif text-[64px] italic"
            >
              {String(active.index + 1).padStart(2, "0")}
            </text>

            {nodes.map((n) => {
              const isActive = n.id === active.id;
              const isRelated = related.has(n.id) || n.links.includes(active.id);
              return (
                <g
                  key={n.id}
                  className="cursor-pointer"
                  onPointerEnter={() => setActiveId(n.id)}
                  onClick={() => setActiveId(n.id)}
                >
                  <circle cx={n.x} cy={n.y} r={20} fill="transparent" />
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={isActive ? 7 : 4}
                    className={cn(
                      "transition-all duration-500",
                      isActive
                        ? "fill-signal"
                        : isRelated
                          ? "fill-foreground"
                          : "fill-background stroke-foreground/50",
                    )}
                  />
                  {isActive ? (
                    <circle cx={n.x} cy={n.y} r={14} fill="none" className="stroke-signal" />
                  ) : null}
                  <text
                    {...labelProps(n)}
                    className={cn(
                      "label-mono text-[10px] transition-[fill] duration-500 max-sm:hidden",
                      isActive && "fill-foreground",
                      !isActive && (isRelated ? "fill-foreground/80" : "fill-muted-foreground/60"),
                    )}
                  >
                    {n.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </Reveal>

        {/* Index: the same data as a list, and the way to explore it by touch or keyboard */}
        <Reveal className="lg:order-1 lg:col-span-5">
          <ul className="border-t border-border">
            {nodes.map((n) => {
              const isActive = n.id === active.id;
              return (
                <li key={n.id} className="border-b border-border">
                  <button
                    type="button"
                    aria-expanded={isActive}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setActiveId(n.id);
                    }}
                    onFocus={() => setActiveId(n.id)}
                    onClick={() => setActiveId(n.id)}
                    className="grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-2 py-3.5 text-left"
                  >
                    <span className="label-mono text-muted-foreground">
                      {String(n.index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "text-2xl tracking-tight transition-[translate,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:text-3xl",
                        isActive ? "translate-x-3 font-serif italic" : "text-muted-foreground",
                      )}
                    >
                      {n.name}
                    </span>
                    <span
                      className={cn(
                        "label-mono",
                        isActive ? "text-signal" : "text-muted-foreground",
                      )}
                    >
                      {n.group}
                    </span>
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-md pb-5 pl-[3rem] leading-relaxed text-muted-foreground">
                        {n.note}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
