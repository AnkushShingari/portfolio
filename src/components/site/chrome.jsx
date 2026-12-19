import { useEffect, useRef, useState } from "react";
import { profile, sections } from "@/content/portfolio";
import { prefersReducedMotion, scrollToId, scrollToY, setLenis } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { ThemeSwitch } from "./theme-switch";
/** Opening curtain with a counter. Sets <html data-loaded> when finished, which starts the reveals. */
export function Loader() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion()) {
      root.dataset["loaded"] = "true";
      return;
    }
    const start = performance.now();
    const duration = 1400;
    let raf = 0;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else root.dataset["loaded"] = "true";
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="loader theme-ink shell flex flex-col justify-between py-6" aria-hidden="true">
      <div className="label-mono flex justify-between text-muted-foreground">
        <span>{profile.name}</span>
        <span>Portfolio</span>
      </div>
      <div>
        <p className="text-right font-serif text-[length:clamp(5rem,calc(var(--vw)*22),18rem)] leading-[0.8] italic tabular-nums">
          {String(count).padStart(3, "0")}
        </p>
        <div className="mt-6 h-px w-full bg-border">
          <div
            className="h-px origin-left bg-foreground"
            style={{ transform: `scaleX(${count / 100})` }}
          />
        </div>
      </div>
    </div>
  );
}
/** Smooth wheel scrolling on desktop, and smooth jumps for every in-page #link. */
export function SmoothScroll() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const link = e.target instanceof Element ? e.target.closest("a") : null;
      const href = link?.getAttribute("href");
      if (!href || !href.startsWith("#") || href.length < 2) return;
      e.preventDefault();
      scrollToId(href.slice(1));
    };
    document.addEventListener("click", onClick);
    let cancelled = false;
    let destroy;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine && !prefersReducedMotion()) {
      void import("lenis").then(({ default: Lenis }) => {
        if (cancelled) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.1 });
        setLenis(lenis);
        destroy = () => {
          lenis.destroy();
          setLenis(null);
        };
      });
    }
    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick);
      destroy?.();
    };
  }, []);
  return null;
}
/** A disc that trails the pointer, grows over links and shows a label over [data-cursor] elements. */
export function Cursor() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState({ mode: "idle", label: "" });
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine && !prefersReducedMotion()) setEnabled(true);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let seen = false;
    let raf = 0;
    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!seen) {
        seen = true;
        x = tx;
        y = ty;
        el.style.opacity = "1";
      }
    };
    const onOver = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const labelled = target?.closest("[data-cursor]");
      if (labelled) {
        const label = labelled.dataset["cursor"] ?? "";
        setState((s) => (s.mode === "label" && s.label === label ? s : { mode: "label", label }));
      } else if (target?.closest("a, button, label, input, textarea")) {
        setState((s) => (s.mode === "link" ? s : { mode: "link", label: "" }));
      } else {
        setState((s) => (s.mode === "idle" ? s : { mode: "idle", label: "" }));
      }
    };
    const tick = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
    };
  }, [enabled]);
  if (!enabled) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[90] opacity-0 mix-blend-difference"
    >
      <div
        className={cn(
          "cursor-disc label-mono grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-[width,height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
          state.mode === "idle" && "size-2.5",
          state.mode === "link" && "size-12",
          state.mode === "label" && "size-24",
        )}
      >
        {state.mode === "label" ? state.label : null}
      </div>
    </div>
  );
}
/**
 * Replaces the window scrollbar on pointer devices: no track, and a handle that inverts against
 * whatever section is behind it. Touch devices keep their own overlay scrollbar.
 */
export function ScrollRail() {
  const rail = useRef(null);
  const thumb = useRef(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) setEnabled(true);
  }, []);
  useEffect(() => {
    const railEl = rail.current;
    const thumbEl = thumb.current;
    if (!enabled || !railEl || !thumbEl) return;
    const root = document.documentElement;
    root.dataset["rail"] = "true";
    let raf = 0;
    let size = 0;
    const metrics = () => {
      const view = window.innerHeight;
      const max = root.scrollHeight - view;
      size = Math.max(40, (view * view) / root.scrollHeight);
      return { view, max };
    };
    const update = () => {
      raf = 0;
      const { view, max } = metrics();
      railEl.style.visibility = max > 0 ? "visible" : "hidden";
      const y = max > 0 ? (window.scrollY / max) * (view - size) : 0;
      thumbEl.style.height = `${size.toFixed(1)}px`;
      thumbEl.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    let grab = null;
    const dragTo = (clientY) => {
      if (grab === null) return;
      const { view, max } = metrics();
      const p = Math.max(0, Math.min(1, (clientY - grab) / (view - size)));
      scrollToY(p * max);
    };
    const onDown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      metrics();
      // Grab the handle where it was pressed; a press on the empty rail centres the handle there.
      grab = e.target === thumbEl ? e.clientY - thumbEl.getBoundingClientRect().top : size / 2;
      railEl.setPointerCapture(e.pointerId);
      railEl.dataset["dragging"] = "true";
      dragTo(e.clientY);
    };
    const onMove = (e) => dragTo(e.clientY);
    const onUp = () => {
      grab = null;
      delete railEl.dataset["dragging"];
    };
    update();
    const ro = new ResizeObserver(queue);
    ro.observe(document.body);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    railEl.addEventListener("pointerdown", onDown);
    railEl.addEventListener("pointermove", onMove);
    railEl.addEventListener("pointerup", onUp);
    railEl.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      delete root.dataset["rail"];
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      railEl.removeEventListener("pointerdown", onDown);
      railEl.removeEventListener("pointermove", onMove);
      railEl.removeEventListener("pointerup", onUp);
      railEl.removeEventListener("pointercancel", onUp);
    };
  }, [enabled]);
  if (!enabled) return null;
  return (
    <div ref={rail} aria-hidden="true" data-testid="scroll-rail" className="scroll-rail">
      <div ref={thumb} data-testid="scroll-thumb" className="scroll-thumb" />
    </div>
  );
}
export function SiteNav() {
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);
  const [bar, setBar] = useState({ left: 4, width: 0 });
  const items = useRef(new Map());
  const dock = useRef(null);
  // The dock floats at the bottom of the window until the footer arrives, then rests above it.
  useEffect(() => {
    const el = dock.current;
    const footer = document.querySelector("footer");
    if (!el || !footer) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const lift = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      el.style.setProperty("--lift", `${lift}px`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const measure = () => {
      const el = items.current.get(active);
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    void document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <header className="blend shell fixed inset-x-0 top-0 z-50 flex items-center justify-between py-5">
        <a
          href="#top"
          className="text-sm font-medium tracking-tight"
          onClick={() => setOpen(false)}
        >
          {profile.name}
          <span className="label-mono ml-3 hidden opacity-60 sm:inline">{profile.role}</span>
        </a>
        <div className="flex shrink-0 items-center gap-2 md:gap-6">
          <ThemeSwitch />
          <a href="#contact" className="link-line hidden pb-0.5 text-sm md:inline">
            Let's talk ↗
          </a>
          <button
            type="button"
            className="label-mono -mr-2 flex items-center gap-2 p-2 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="relative block h-2 w-5" aria-hidden="true">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-500",
                  open && "translate-y-1 rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500",
                  open && "-translate-y-[3px] -rotate-45",
                )}
              />
            </span>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {/* Desktop: floating dock with a sliding marker for the section in view */}
      <nav
        ref={dock}
        aria-label="Sections"
        className="theme-ink fixed bottom-[calc(1.5rem+var(--lift,0px))] left-1/2 z-50 hidden -translate-x-1/2 border border-border md:block"
      >
        <ul className="relative isolate flex p-1">
          <li
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 z-10 bg-foreground mix-blend-difference transition-[left,width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ left: bar.left, width: bar.width }}
          />
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                ref={(el) => {
                  if (el) items.current.set(s.id, el);
                  else items.current.delete(s.id);
                }}
                aria-current={active === s.id ? "location" : undefined}
                className="label-mono flex items-baseline gap-2 px-4 py-2.5"
              >
                <span className="opacity-50">{String(i).padStart(2, "0")}</span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile: full-screen index */}
      <div
        id="mobile-menu"
        data-open={open}
        inert={!open}
        className="menu-panel theme-ink shell fixed inset-0 z-40 flex flex-col justify-between pt-24 pb-8 md:hidden"
      >
        <nav aria-label="Menu">
          <ul>
            {sections.map((s, i) => (
              <li key={s.id} className="overflow-hidden border-b border-border">
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-3.5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transform: open ? "none" : "translateY(110%)",
                    transitionDelay: open ? `${150 + i * 60}ms` : "0ms",
                  }}
                >
                  <span
                    className={cn(
                      "font-serif text-[2.75rem] leading-none",
                      active === s.id && "italic",
                    )}
                  >
                    {s.label}
                  </span>
                  <span className="label-mono text-muted-foreground">
                    {String(i).padStart(2, "0")}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-4">
          <p className="label-mono flex items-center gap-3">
            <span className="size-2 rounded-full bg-signal" aria-hidden="true" />
            {profile.availability}
          </p>
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="btn btn-solid justify-between"
          >
            Start a conversation <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </>
  );
}
