import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { profile } from "@/content/portfolio";
import { useScrollVar } from "@/hooks/use-motion";
import { prefersReducedMotion } from "@/lib/scroll";
import { Magnetic, Reveal, SplitText } from "./primitives";
/** A field of dots that swell and part around the pointer. Drawn once and left still on touch. */
function DotField() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const gap = 30;
    const reach = 170;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(canvas).color;
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const f = dist < reach ? (1 - dist / reach) ** 2 : 0;
          const push = f * 16;
          const px = dist > 0 ? x + (dx / dist) * push : x;
          const py = dist > 0 ? y + (dy / dist) * push : y;
          ctx.globalAlpha = 0.16 + f * 0.75;
          ctx.beginPath();
          ctx.arc(px, py, 0.9 + f * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    resize();
    window.addEventListener("resize", resize);
    // The canvas needs a fresh paint when inherited theme tokens change, including on touch.
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const interactive =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion();
    if (!interactive)
      return () => {
        window.removeEventListener("resize", resize);
        themeObserver.disconnect();
      };
    const tick = () => {
      raf = 0;
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;
      draw();
      const moving =
        Math.abs(pointer.tx - pointer.x) > 0.2 || Math.abs(pointer.ty - pointer.y) > 0.2;
      if (moving && visible) raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.x < -9000) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 size-full text-foreground [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_70%,transparent)]"
    />
  );
}
export function Hero() {
  const ref = useScrollVar();
  return (
    <section
      id="top"
      ref={ref}
      className="shell relative flex min-h-svh flex-col justify-between overflow-hidden pt-24 pb-10 md:pb-28"
    >
      <DotField />

      <Reveal
        className="label-mono relative flex justify-between gap-6 text-muted-foreground"
        delay={200}
      >
        <span>Portfolio — 2026</span>
        <span className="hidden sm:inline">{profile.specialisms.join(" · ")}</span>
        <span>(Scroll)</span>
      </Reveal>

      <div className="relative my-6 md:my-12">
        <h1 className="relative text-[length:calc(var(--vw)*20)] md:text-[length:clamp(3.6rem,calc(var(--vw)*15.2),17rem)] leading-[0.86] font-medium tracking-[-0.055em]">
          <span className="block" style={{ translate: "calc(var(--sy, 0) * calc(var(--vw)*7)) 0" }}>
            <SplitText text="Software" by="char" stagger={55} />
          </span>
          <span
            className="block pl-[calc(var(--vw)*10)] text-[1.08em] tracking-[-0.03em] md:pl-[calc(var(--vw)*17)]"
            style={{ translate: "calc(var(--sy, 0) * calc(var(--vw)*-7)) 0" }}
          >
            <SplitText text="*Developer*" by="char" stagger={55} delay={250} />
          </span>
        </h1>
      </div>

      <div className="relative grid gap-10 md:grid-cols-12 md:items-end">
        <Reveal className="md:col-span-5" delay={700}>
          <p className="label-mono mb-4 text-muted-foreground">{profile.focus}</p>
          <p className="max-w-md text-lg leading-snug text-balance md:text-xl">{profile.intro}</p>
        </Reveal>
        <Reveal className="flex flex-col gap-6 md:col-span-4 md:col-start-9" delay={850}>
          <p className="label-mono flex items-center gap-3">
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
              <span className="relative size-2 rounded-full bg-signal" />
            </span>
            {profile.availability}
          </p>
          <div className="flex flex-wrap gap-3">
            <Magnetic>
              <a href="#work" className="btn btn-solid">
                Selected work <ArrowDown className="size-4" aria-hidden="true" />
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#contact" className="btn">
                Get in touch <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </Magnetic>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
