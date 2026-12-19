import { Fragment, useRef } from "react";
import { useReveal } from "@/hooks/use-motion";
import { cn } from "@/lib/utils";
export function Reveal({ children, className, delay = 0 }) {
  const ref = useReveal();
  return (
    <div ref={ref} data-reveal className={className} style={{ "--d": `${delay}ms` }}>
      {children}
    </div>
  );
}
/**
 * Staggered text reveal. Wrap a word in *asterisks* to set it in the serif italic.
 * Screen readers get the plain sentence; the animated pieces are hidden from them.
 */
export function SplitText({ text, by = "word", delay = 0, stagger = 45, className }) {
  const ref = useReveal();
  const words = text.split(" ");
  let unit = 0;
  return (
    <span
      ref={ref}
      data-split
      className={cn("block", className)}
      style={{ "--d": `${delay}ms`, "--s": `${stagger}ms` }}
    >
      <span className="sr-only">{text.replaceAll("*", "")}</span>
      <span aria-hidden="true" className="split-mask">
        {words.map((word, w) => {
          const emphasis = word.startsWith("*");
          const clean = word.replaceAll("*", "");
          const pieces = by === "char" ? Array.from(clean) : [clean];
          return (
            <Fragment key={w}>
              <span
                className={cn("whitespace-nowrap", emphasis && "font-serif font-normal italic")}
              >
                {pieces.map((piece, p) => (
                  <span key={p} className="split-inner" style={{ "--i": unit++ }}>
                    {piece}
                  </span>
                ))}
              </span>
              {w < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
      </span>
    </span>
  );
}
/** Pulls its child a little toward the pointer. Mouse only. */
export function Magnetic({ children, strength = 0.3, className }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("inline-block transition-transform duration-300 ease-out", className)}
    >
      {children}
    </span>
  );
}
export function SectionLabel({ index, label }) {
  return (
    <p className="label-mono flex items-baseline gap-3 text-muted-foreground">
      <span>({index})</span>
      <span className="text-foreground">{label}</span>
    </p>
  );
}
