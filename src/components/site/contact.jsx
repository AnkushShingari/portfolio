import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { useId, useRef, useState } from "react";
import { profile, topics } from "@/content/portfolio";
import { buildMailto, validateContact } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { Magnetic, Reveal, SectionLabel, SplitText } from "./primitives";
const empty = { name: "", email: "", topic: topics[0], message: "" };
const fieldClass =
  "w-full border-b bg-transparent py-3 text-lg outline-hidden transition-colors duration-300 placeholder:text-muted-foreground/50 focus:border-foreground";
function ContactForm() {
  const id = useId();
  const formRef = useRef(null);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const errorCount = Object.keys(errors).length;
  const set = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) {
      setErrors((e) => {
        const next = { ...e };
        delete next[field];
        return next;
      });
    }
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    const result = validateContact(values);
    if (!result.ok) {
      setErrors(result.errors);
      const first = ["name", "email", "message"].find((f) => result.errors[f]);
      if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // `website` is a honeypot field; real users leave it empty.
        body: JSON.stringify({ ...result.values, website: formRef.current?.website?.value ?? "" }),
      });
      if (res.status === 422) {
        const body = await res.json().catch(() => ({}));
        setErrors(body.errors ?? {});
        setStatus("idle");
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("sent");
    } catch {
      // Server unreachable or failing: fall back to the visitor's email app.
      window.location.href = buildMailto(profile.email, result.values);
      setStatus("idle");
    }
  };

  if (status === "sent") {
    return (
      <div
        role="status"
        className="flex min-h-[28rem] flex-col justify-between border border-border p-6 md:p-10"
      >
        <span className="grid size-12 place-items-center rounded-full bg-signal text-ink">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="font-serif text-5xl leading-none italic md:text-7xl">Almost there.</p>
          <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">
            Your message has been received and a confirmation is on its way to your inbox. If it
            doesn't arrive, write to{" "}
            <a
              href={`mailto:${profile.email}`}
              className="text-foreground underline underline-offset-4"
            >
              {profile.email}
            </a>
            .
          </p>
          <button
            type="button"
            className="btn mt-8"
            onClick={() => {
              setValues(empty);
              setStatus("idle");
            }}
          >
            Write another
          </button>
        </div>
      </div>
    );
  }
  const field = (name, label, type, placeholder, autoComplete) => (
    <div>
      <label
        htmlFor={`${id}-${name}`}
        className="label-mono flex justify-between text-muted-foreground"
      >
        {label}
        <span aria-hidden="true">Required</span>
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={values[name]}
        onChange={(e) => set(name, e.target.value)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
        className={cn(fieldClass, errors[name] ? "border-signal" : "border-border")}
      />
      {errors[name] ? (
        <p id={`${id}-${name}-error`} className="mt-2 text-sm text-signal">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );
  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-10">
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      {errorCount > 0 ? (
        <p role="alert" className="flex items-center gap-3 border border-signal px-4 py-3 text-sm">
          <span className="size-2 shrink-0 rounded-full bg-signal" aria-hidden="true" />
          {errorCount === 1 ? "One field needs" : `${errorCount} fields need`} another look before
          this can go.
        </p>
      ) : null}

      <div className="grid gap-10 sm:grid-cols-2">
        {field("name", "Your name", "text", "Jane Doe", "name")}
        {field("email", "Email", "email", "jane@studio.com", "email")}
      </div>

      <fieldset>
        <legend className="label-mono text-muted-foreground">What is it about?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {topics.map((topic) => (
            <label key={topic} className="cursor-pointer">
              <input
                type="radio"
                name="topic"
                value={topic}
                checked={values.topic === topic}
                onChange={() => set("topic", topic)}
                className="peer sr-only"
              />
              <span className="block border border-border px-4 py-2.5 text-sm transition-colors duration-300 peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal hover:border-foreground">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor={`${id}-message`}
          className="label-mono flex justify-between text-muted-foreground"
        >
          Message
          <span aria-hidden="true">{values.message.trim().length} / 2000</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={4}
          placeholder="A few lines about what you're building, and when."
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? `${id}-message-error` : undefined}
          className={cn(
            fieldClass,
            "resize-none",
            errors.message ? "border-signal" : "border-border",
          )}
        />
        {errors.message ? (
          <p id={`${id}-message-error`} className="mt-2 text-sm text-signal">
            {errors.message}
          </p>
        ) : null}
      </div>

      <Magnetic>
        <button type="submit" className="btn btn-solid" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </button>
      </Magnetic>
    </form>
  );
}
export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  return (
    <section id="contact" className="theme-ink shell overflow-hidden pt-24 md:pt-40">
      <SectionLabel index="05" label="Contact" />
      <h2 className="mt-10 text-[length:clamp(3rem,calc(var(--vw)*10.5),11rem)] leading-[0.88] font-medium tracking-[-0.055em]">
        <SplitText text="Let's build" />
        <span className="block md:pl-[calc(var(--vw)*14)]">
          <SplitText text="something *worth*" delay={120} />
        </span>
        <SplitText text="*remembering.*" delay={240} />
      </h2>

      <div className="mt-20 grid gap-16 md:mt-32 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="label-mono text-muted-foreground">Write directly</p>
          <a
            href={`mailto:${profile.email}`}
            className="link-line mt-4 inline-block pb-1 text-xl break-all md:text-2xl"
          >
            {profile.email}
          </a>
          <div>
            <button
              type="button"
              onClick={copy}
              className="label-mono mt-4 flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {copied ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
              <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
            </button>
          </div>

          <p className="label-mono mt-14 text-muted-foreground">Elsewhere</p>
          <ul className="mt-4 border-t border-border">
            {profile.socials.map((social) => (
              <li key={social.label} className="border-b border-border">
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-4 text-lg transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:pl-3"
                >
                  {social.label}
                  <ArrowUpRight
                    className="size-5 transition-transform duration-500 group-hover:rotate-45"
                    strokeWidth={1.25}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="lg:col-span-7 lg:col-start-6" delay={150}>
          <ContactForm />
        </Reveal>
      </div>

      <footer className="mt-28 md:mt-40">
        <div className="label-mono flex flex-wrap items-center justify-between gap-4 border-t border-border py-5 text-muted-foreground">
          <span>© 2026 {profile.name}</span>
          <span className="hidden sm:inline">Designed & built by hand</span>
          <a href="#top" className="flex items-center gap-2 text-foreground">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </a>
        </div>
        <p
          aria-hidden="true"
          className="-mb-[0.14em] text-center text-[length:calc(var(--vw)*13.4)] leading-[0.8] font-medium tracking-[-0.065em] whitespace-nowrap select-none md:pb-0"
        >
          {profile.name}
        </p>
      </footer>
    </section>
  );
}
