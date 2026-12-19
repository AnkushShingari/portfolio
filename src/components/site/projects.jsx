import { ArrowUpRight } from "lucide-react";
import { projects } from "@/content/portfolio";
import { useScrollVar } from "@/hooks/use-motion";
import { cn } from "@/lib/utils";
import { Reveal, SectionLabel, SplitText } from "./primitives";
/* Previews are drawn in code rather than screenshots, so they stay sharp and theme-aware. */
function CalendarArt() {
  const booked = [2, 3, 9, 12, 18, 19, 20, 25];
  return (
    <div className="absolute inset-[9%] flex flex-col border border-border bg-background">
      <div className="label-mono flex justify-between border-b border-border px-4 py-3 text-muted-foreground">
        <span>Availability</span>
        <span>08 booked</span>
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-4">
        {Array.from({ length: 28 }, (_, i) => (
          <div
            key={i}
            className={cn(
              "label-mono border-r border-b border-border p-2 text-muted-foreground",
              booked.includes(i) && "bg-foreground text-background",
              i === 16 && "bg-signal text-ink",
            )}
          >
            {String(i + 1).padStart(2, "0")}
          </div>
        ))}
      </div>
    </div>
  );
}
function EditorialArt() {
  return (
    <div className="absolute inset-[9%] flex flex-col justify-between border border-border bg-background p-[7%]">
      <div className="label-mono flex justify-between text-muted-foreground">
        <span>Issue 04</span>
        <span>Menu</span>
      </div>
      <div>
        <p className="font-serif text-[length:clamp(3rem,calc(var(--vw)*9),8rem)] leading-[0.85] italic">
          Meridian
        </p>
        <div className="mt-[8%] grid grid-cols-5 gap-4">
          <div className="col-span-2 space-y-2">
            {[100, 86, 94, 60].map((w) => (
              <div key={w} className="h-px bg-foreground/50" style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="col-span-3 aspect-[4/3] bg-foreground/10">
            <div className="size-1/3 bg-signal" />
          </div>
        </div>
      </div>
    </div>
  );
}
function FlowArt() {
  const boxes = [
    { x: 30, y: 120, label: "Form" },
    { x: 190, y: 40, label: "Validate" },
    { x: 190, y: 200, label: "Record" },
    { x: 350, y: 120, label: "Notify" },
  ];
  return (
    <svg viewBox="0 0 480 300" className="absolute inset-[7%] size-[86%]">
      {[
        "M130 142 C160 142 160 62 190 62",
        "M130 142 C160 142 160 222 190 222",
        "M290 62 C320 62 320 142 350 142",
        "M290 222 C320 222 320 142 350 142",
      ].map((d) => (
        <path key={d} d={d} fill="none" className="flow-dash stroke-signal" strokeWidth={1.25} />
      ))}
      {boxes.map((b, i) => (
        <g key={b.label}>
          <rect
            x={b.x}
            y={b.y}
            width={100}
            height={44}
            className={cn("stroke-foreground/40", i === 3 ? "fill-foreground" : "fill-background")}
          />
          <text
            x={b.x + 12}
            y={b.y + 27}
            className={cn(
              "label-mono text-[10px]",
              i === 3 ? "fill-background" : "fill-foreground",
            )}
          >
            {b.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
function SpecimenArt() {
  return (
    <div className="absolute inset-[9%] grid grid-cols-3 grid-rows-2 border-t border-l border-border">
      {[
        <span key="a" className="label-mono border border-foreground px-4 py-2">
          Button
        </span>,
        <span key="b" className="label-mono bg-foreground px-4 py-2 text-background">
          Button
        </span>,
        <span key="c" className="flex h-5 w-10 items-center rounded-full bg-signal p-0.5">
          <span className="ml-auto size-4 rounded-full bg-background" />
        </span>,
        <span
          key="d"
          className="w-2/3 border-b border-foreground pb-2 text-left text-sm text-muted-foreground"
        >
          Field
        </span>,
        <span key="e" className="relative h-px w-2/3 bg-foreground/40">
          <span className="absolute top-1/2 left-1/3 size-3 -translate-y-1/2 bg-foreground" />
        </span>,
        <span key="f" className="font-serif text-5xl italic">
          Aa
        </span>,
      ].map((item, i) => (
        <div
          key={i}
          className="grid place-items-center border-r border-b border-border bg-background"
        >
          {item}
        </div>
      ))}
    </div>
  );
}
const art = {
  calendar: CalendarArt,
  editorial: EditorialArt,
  flow: FlowArt,
  specimen: SpecimenArt,
};
/** Framed preview that drifts with scroll and leans toward the pointer. */
function Preview({ project, index, className }) {
  const ref = useScrollVar();
  const Art = art[project.preview];
  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const onLeave = (e) => {
    e.currentTarget.style.setProperty("--mx", "0");
    e.currentTarget.style.setProperty("--my", "0");
  };
  return (
    <div
      ref={ref}
      data-cursor={`Case 0${index + 1}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("group relative overflow-hidden border border-border bg-card", className)}
    >
      <div
        className="absolute inset-[-5%] transition-[scale,translate] duration-700 ease-out group-hover:scale-[1.04]"
        style={{
          translate: "calc(var(--mx, 0) * -22px) calc(var(--my, 0) * -22px + var(--sy, 0) * 22px)",
        }}
      >
        <Art />
      </div>
      <span className="label-mono absolute top-3 left-3 text-muted-foreground">0{index + 1}</span>
      <span className="label-mono absolute right-3 bottom-3 text-muted-foreground opacity-0 transition-opacity duration-500 group-hover:opacity-100">
        {project.type}
      </span>
    </div>
  );
}
function Details({ project, className }) {
  return (
    <div className={className}>
      <p className="leading-relaxed text-muted-foreground">{project.description}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="label-mono border border-border px-2.5 py-1.5">
            {tag}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap gap-6">
        {project.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            className="group/link inline-flex items-center gap-2 text-sm"
          >
            <span className="link-line pb-0.5">{link.label}</span>
            <ArrowUpRight
              className="size-4 transition-transform duration-500 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
function Title({ project, className }) {
  return (
    <h3
      className={cn(
        "text-[length:clamp(3rem,calc(var(--vw)*8),7.5rem)] leading-[0.9] font-medium tracking-[-0.05em]",
        className,
      )}
    >
      <SplitText text={project.title} by="char" stagger={35} />
    </h3>
  );
}
function ProjectBlock({ project, index }) {
  const meta = (
    <p className="label-mono flex justify-between gap-4 text-muted-foreground">
      <span>
        0{index + 1} / 0{projects.length}
      </span>
      <span>{project.type}</span>
    </p>
  );
  if (project.layout === "wide") {
    return (
      <article className="border-t border-border pt-5">
        {meta}
        <Reveal className="mt-6">
          <Preview project={project} index={index} className="aspect-[4/3] md:aspect-[21/9]" />
        </Reveal>
        <div className="mt-8 grid gap-8 md:grid-cols-12">
          <Title project={project} className="md:col-span-6" />
          <Reveal className="md:col-span-4 md:col-start-9">
            <Details project={project} />
          </Reveal>
        </div>
      </article>
    );
  }
  if (project.layout === "split") {
    return (
      <article className="grid gap-8 border-t border-border pt-5 md:grid-cols-12">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-24">
            {meta}
            <Title project={project} className="mt-8" />
            <Reveal className="mt-8">
              <Details project={project} />
            </Reveal>
          </div>
        </div>
        <Reveal className="md:col-span-7 md:col-start-6">
          <Preview project={project} index={index} className="aspect-[4/5]" />
        </Reveal>
      </article>
    );
  }
  if (project.layout === "reverse") {
    return (
      <article className="grid gap-8 border-t border-border pt-5 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          {meta}
          <Reveal className="mt-6">
            <Preview project={project} index={index} className="aspect-square md:aspect-[4/3]" />
          </Reveal>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <Title
            project={project}
            className="md:text-[length:clamp(3rem,calc(var(--vw)*6),6rem)]"
          />
          <Reveal className="mt-8">
            <Details project={project} />
          </Reveal>
        </div>
      </article>
    );
  }
  return (
    <article className="border-t border-border pt-5">
      {meta}
      <div className="mt-6 grid md:grid-cols-12">
        <Reveal className="md:col-span-8 md:col-start-3">
          <Preview project={project} index={index} className="aspect-[4/3] md:aspect-[16/9]" />
        </Reveal>
      </div>
      <Title
        project={project}
        className="pointer-events-none relative z-10 -mt-[0.42em] text-center text-[length:clamp(4rem,calc(var(--vw)*17),16rem)] mix-blend-difference"
      />
      <Reveal className="mx-auto mt-8 max-w-xl md:mt-12">
        <Details project={project} />
      </Reveal>
    </article>
  );
}
export function Projects() {
  return (
    <section id="work" className="theme-ink shell py-24 md:py-40">
      <div className="grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-3">
          <SectionLabel index="03" label="Selected work" />
        </div>
        <h2 className="text-[length:clamp(4rem,calc(var(--vw)*15),15rem)] leading-[0.82] font-medium tracking-[-0.06em] md:col-span-9">
          <SplitText text="Work" by="char" stagger={60} />
        </h2>
      </div>
      <div className="mt-20 space-y-28 md:mt-32 md:space-y-48">
        {projects.map((project, i) => (
          <ProjectBlock key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
