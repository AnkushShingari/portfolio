import { employment, experience } from "@/content/portfolio";
import { Reveal, SectionLabel, SplitText } from "./primitives";
export function Experience() {
  return (
    <section id="experience" className="shell py-24 md:py-40">
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-3">
          <SectionLabel index="04" label="Experience" />
        </div>
        <div className="md:col-span-9">
          <h2 className="text-[length:clamp(2.5rem,calc(var(--vw)*7),7rem)] leading-[0.92] font-medium tracking-[-0.045em]">
            <SplitText text="*Three* years," />
            <SplitText text="one team." delay={120} />
          </h2>
          <Reveal
            className="mt-12 grid gap-6 border-t border-foreground pt-5 sm:grid-cols-3"
            delay={200}
          >
            <div>
              <p className="label-mono text-muted-foreground">Company</p>
              <p className="mt-2 text-lg">{employment.company}</p>
            </div>
            <div>
              <p className="label-mono text-muted-foreground">Role</p>
              <p className="mt-2 text-lg">{employment.role}</p>
            </div>
            <div>
              <p className="label-mono text-muted-foreground">Tenure</p>
              <p className="mt-2 text-lg">{employment.tenure}</p>
            </div>
          </Reveal>
        </div>
      </div>

      <ol className="mt-20 md:mt-28">
        {experience.map((item, i) => (
          <li key={item.area} className="group relative border-t border-border last:border-b">
            <div
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 bg-foreground transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
            />
            <Reveal delay={i * 80}>
              <div className="relative grid gap-5 py-8 transition-[color,padding] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:text-background md:grid-cols-12 md:py-12 md:group-hover:px-6">
                <p className="label-mono md:col-span-2 md:pt-3">0{i + 1}</p>
                <div className="md:col-span-5">
                  <h3 className="font-serif text-4xl leading-none md:text-6xl">{item.area}</h3>
                  <p className="mt-3 opacity-60">{item.summary}</p>
                </div>
                <ul className="space-y-2.5 md:col-span-5 md:pt-2">
                  {item.duties.map((duty) => (
                    <li
                      key={duty}
                      className="flex gap-3 text-sm leading-relaxed opacity-70 group-hover:opacity-100"
                    >
                      <span aria-hidden="true">—</span>
                      {duty}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
