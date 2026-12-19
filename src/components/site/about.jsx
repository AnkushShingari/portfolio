import { useEffect, useRef, useState } from "react";
import { principles, profile, standards } from "@/content/portfolio";
import { prefersReducedMotion } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { Reveal, SectionLabel } from "./primitives";
/** Words darken one by one as the paragraph travels up the screen. */
function ScrollText({ text }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const words = Array.from(el.querySelectorAll("[data-w]"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const head = p * (words.length + 3);
      words.forEach((word, i) => {
        const o = Math.max(0, Math.min(1, head - i));
        word.style.opacity = (0.16 + o * 0.84).toFixed(3);
      });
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
  return (
    <p
      ref={ref}
      className="text-[length:clamp(1.75rem,calc(var(--vw)*4.1),4rem)] leading-[1.08] font-medium tracking-[-0.035em] text-balance"
    >
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span
            data-w
            className={cn(word.startsWith("*") && "font-serif font-normal tracking-normal italic")}
          >
            {word.replaceAll("*", "")}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}
function Counter({ from, to, suffix }) {
  const ref = useRef(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    setValue(from);
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 1600);
          setValue(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 4))));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [from, to]);
  return (
    <span ref={ref} className="flex items-baseline gap-1.5">
      <span className="font-serif text-[length:clamp(4rem,calc(var(--vw)*9),8.5rem)] leading-[0.85] tabular-nums">
        {String(value).padStart(2, "0")}
      </span>
      {suffix ? <span className="label-mono text-muted-foreground">{suffix}</span> : null}
    </span>
  );
}
export function About() {
  return (
    <section id="about" className="shell border-t border-border py-24 md:py-40">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-3">
          <div className="md:sticky md:top-24">
            <SectionLabel index="01" label="About" />
            <Reveal className="mt-8 w-40 md:mt-10 md:w-full md:max-w-[13.75rem]">
              <img
                src="/images/ankush-about-portrait.jpeg"
                alt={profile.portraitAlt}
                width={768}
                height={1024}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover object-bottom grayscale"
              />
            </Reveal>
          </div>
        </div>
        <div className="md:col-span-9">
          <ScrollText text={profile.statement} />

          <div className="mt-20 grid gap-x-10 gap-y-12 md:mt-32 md:grid-cols-3">
            {principles.map((item, i) => (
              <Reveal
                key={item.title}
                delay={i * 120}
                className={cn(i === 1 && "md:mt-16", i === 2 && "md:mt-32")}
              >
                <div className="border-t border-foreground pt-4">
                  <p className="label-mono flex justify-between">
                    <span>{item.title}</span>
                    <span className="text-muted-foreground">0{i + 1}</span>
                  </p>
                  <p className="mt-6 leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      <dl className="mt-24 grid grid-cols-2 border-t border-border md:mt-40 md:grid-cols-4">
        {standards.map((item, i) => (
          <Reveal
            key={item.label}
            delay={i * 100}
            className={cn(
              "border-b border-border py-8 md:border-b-0 md:px-6 md:first:pl-0",
              i % 2 === 1 && "border-l pl-5",
              i > 0 && "md:border-l",
            )}
          >
            <dd>
              <Counter from={item.from} to={item.to} suffix={item.suffix} />
            </dd>
            <dt className="mt-5 max-w-[14rem] text-sm leading-snug text-muted-foreground">
              {item.label}
            </dt>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
