"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from "react";
import Bottle from "./contact/Bottle";
import { submitContact } from "./contact/submitContact";

/* ---------- static decorative data (no randomness, so SSR/CSR always match) ---------- */
const v = (o: Record<string, string>) => o as CSSProperties;

const BUBBLES = [
  { x: "8%", s: "8px", d: "24s", dl: "-3s" },
  { x: "22%", s: "12px", d: "30s", dl: "-14s" },
  { x: "47%", s: "7px", d: "26s", dl: "-20s" },
  { x: "58%", s: "10px", d: "32s", dl: "-8s" },
  { x: "74%", s: "6px", d: "22s", dl: "-17s" },
  { x: "86%", s: "13px", d: "34s", dl: "-1s" },
  { x: "93%", s: "8px", d: "28s", dl: "-23s" },
  { x: "33%", s: "9px", d: "36s", dl: "-27s" },
];
const BOTTLES = [
  { left: "44%", top: "4%", w: 120, rot: 12, float: "a", d: "11s", dl: "-3s", scroll: "#e6d9b5" },
  { left: "8%", top: "44%", w: 92, rot: -18, float: "b", d: "13s", dl: "-7s", scroll: "#dfd3ae" },
  { left: "66%", top: "54%", w: 70, rot: 32, float: "a", d: "9s", dl: "-1s", scroll: "#e9dcb8" },
];

const CSS = `
.cs-root{background:linear-gradient(to bottom,#050809 0%,#050809 100%)}
.cs-bubble{position:absolute;bottom:-24px;left:var(--x);width:var(--s);height:var(--s);border-radius:50%;opacity:0;
  border:1px solid rgba(190,240,220,.28);background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.22),rgba(255,255,255,0) 55%);
  animation:cs-rise var(--d) linear infinite;animation-delay:var(--dl);will-change:transform,opacity}
@keyframes cs-rise{0%{transform:translate3d(0,0,0);opacity:0}10%{opacity:.8}50%{transform:translate3d(10px,-45vh,0)}90%{opacity:.6}100%{transform:translate3d(-6px,-95vh,0);opacity:0}}
@keyframes cs-drift{from{transform:translate3d(0,0,0);opacity:.15}to{transform:translate3d(18px,-26px,0);opacity:.6}}
.cs-bottle{position:absolute;left:var(--l);top:var(--t);width:calc(var(--w)*1px);transform:rotate(calc(var(--r)*1deg))}
.cs-float{animation:cs-bob-a var(--d) ease-in-out infinite;animation-delay:var(--dl)}
.cs-float-b{animation-name:cs-bob-b}
@keyframes cs-bob-a{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}50%{transform:translate3d(0,-10px,0) rotate(2deg)}}
@keyframes cs-bob-b{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}50%{transform:translate3d(8px,-7px,0) rotate(-2deg)}}
@media (max-width:1023px){.cs-bottle{width:calc(var(--w)*.75px)}}
@media (max-width:639px){.cs-hide-sm{display:none}}
.cs-root[data-active="false"] *{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){
  .cs-root *{animation:none!important;transition:none!important}
  .cs-bubble{display:none}.cs-ray{opacity:.7}
}`;

/* ---------- form ---------- */
type Status = "idle" | "loading" | "success" | "error";
interface Values { name: string; email: string; message: string }
type Errors = Partial<Record<keyof Values, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!v.email.trim()) e.email = "Please enter your email address.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "That email address doesn't look right.";
  if (v.message.trim().length < 10) e.message = "Please write at least 10 characters.";
  else if (v.message.length > 3000) e.message = "Please keep your message under 3000 characters.";
  return e;
}

const inputCls =
  "w-full rounded-lg border bg-[#050809]/40 px-4 py-3 text-base text-[#F5F5F2] placeholder:text-neutral-500 outline-none transition-colors focus-visible:border-[#7fd1ae] focus-visible:ring-2 focus-visible:ring-[#7fd1ae]/50";

export default function ContactSection() {
  const uid = useId();
  const rootRef = useRef<HTMLElement>(null);
  const nudgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const timers = useRef<number[]>([]);
  const successRef = useRef<HTMLDivElement>(null);

  const [values, setValues] = useState<Values>({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState("");

  const errors = validate(values);
  const showErr = (k: keyof Values) => (touched[k] ? errors[k] : undefined);
  const id = (k: string) => `${uid}-${k}`;

  // Pause decorative animation while the section is off-screen (no JS loop, just toggles an attribute)
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.setAttribute("data-active", String(e.isIntersecting)), { rootMargin: "100px" });
    io.observe(el);
    const pending = timers.current;
    return () => {
      io.disconnect();
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => setValues((s) => ({ ...s, [k]: e.target.value }));
  const blur = (k: keyof Values) => () => setTouched((s) => ({ ...s, [k]: true }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    setTouched({ name: true, email: true, message: true });
    const errs = validate(values);
    const first = (["name", "email", "message"] as const).find((k) => errs[k]);
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }
    setStatus("loading");
    setServerError("");
    try {
      await submitContact({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
      setValues({ name: "", email: "", message: "" });
      setTouched({});
      setStatus("success");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  // Click near a bottle: it drifts away a little, tilts slightly, then eases back into its float.
  function onPointerDown(e: PointerEvent<HTMLElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    nudgeRefs.current.forEach((el, i) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0) return;
      const dx = r.left + r.width / 2 - e.clientX;
      const dy = r.top + r.height / 2 - e.clientY;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) * 0.75 + 40;
      if (dist > reach) return;
      const len = dist || 1;
      const push = 24 + (1 - dist / reach) * 20;
      const tx = (dx / len) * push + (Math.random() - 0.5) * 10;
      const ty = (dy / len) * push * 0.8 + (Math.random() - 0.5) * 10;
      const rot = (dx >= 0 ? 1 : -1) * (3 + Math.random() * 3);
      el.style.transition = "transform 2.6s cubic-bezier(.22,.61,.36,1)";
      el.style.transform = `translate3d(${tx}px,${ty}px,0) rotate(${rot}deg)`;
      window.clearTimeout(timers.current[i]);
      timers.current[i] = window.setTimeout(() => {
        el.style.transition = "transform 5s cubic-bezier(.45,.05,.55,.95)";
        el.style.transform = "translate3d(0,0,0) rotate(0deg)";
      }, 2200);
    });
  }

  const border = (k: keyof Values) => (showErr(k) ? "border-[#e58f8f]" : "border-white/15");
  const errP = (k: keyof Values) =>
    showErr(k) ? (
      <p id={id(`${k}-err`)} className="mt-1.5 text-sm text-[#f2a5a5]">
        {errors[k]}
      </p>
    ) : null;
  const aria = (k: keyof Values) => ({
    "aria-invalid": showErr(k) ? true : undefined,
    "aria-describedby": showErr(k) ? id(`${k}-err`) : undefined,
  });

  return (
    <section
      ref={rootRef}
      id="contact"
      aria-labelledby={id("title")}
      data-active="true"
      onPointerDown={onPointerDown}
      className="cs-root relative isolate overflow-visible h-screen text-[#F5F5F2]"
    >
      <style>{CSS}</style>

      {/* Underwater atmosphere: static layers, CSS transform/opacity animation only */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {BUBBLES.map((b, i) => (
          <span key={i} className={`cs-bubble ${i >= 4 ? "cs-hide-sm" : ""}`} style={v({ "--x": b.x, "--s": b.s, "--d": b.d, "--dl": b.dl })} />
        ))} 
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16">
        {/* Form (primary focus) */}
        <div className="max-w-xl">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-neutral-400 sm:text-sm sm:tracking-[0.4em] select-none">GET IN TOUCH</p>
          <h2 id={id("title")} className="text-3xl font-bold leading-tight select-none sm:text-5xl">
            Send a message
          </h2>
          <p className="text-md mt-4 font-serif select-none leading-tight text-neutral-400 md:text-lg">
            <em>Have a project, a role, or just want to say hello? Write a few lines and I&rsquo;ll reply 🤗.</em>
          </p>

          {status === "success" ? (
            <div
              ref={successRef}
              tabIndex={-1}
              role="status"
              className="mt-8 rounded-lg border border-[#7fd1ae]/40 bg-[#050809]/40 p-6 outline-none"
            >
              <p className="text-lg font-medium">Message sent.</p>
              <p className="mt-1 text-neutral-400">Thanks for reaching out. I&rsquo;ll get back to you soon.</p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-4 text-sm uppercase tracking-[0.2em] text-[#7fd1ae] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fd1ae]/60"
              >
                Write another
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
              <div>
                <label htmlFor={id("name")} className="mb-1.5 block text-sm text-neutral-300">Name</label>
                <input id={id("name")} name="name" type="text" autoComplete="name" value={values.name}
                  onChange={set("name")} onBlur={blur("name")} className={`${inputCls} ${border("name")}`} {...aria("name")} />
                {errP("name")}
              </div>
              <div>
                <label htmlFor={id("email")} className="mb-1.5 block text-sm text-neutral-300">Email</label>
                <input id={id("email")} name="email" type="email" autoComplete="email" inputMode="email" value={values.email}
                  onChange={set("email")} onBlur={blur("email")} className={`${inputCls} ${border("email")}`} {...aria("email")} />
                {errP("email")}
              </div>
              <div>
                <label htmlFor={id("message")} className="mb-1.5 block text-sm text-neutral-300">Message</label>
                <textarea id={id("message")} name="message" rows={5} value={values.message}
                  onChange={set("message")} onBlur={blur("message")} className={`${inputCls} ${border("message")} resize-none`} {...aria("message")} />
                {errP("message")}
              </div>

              {status === "error" && (
                <p role="alert" className="rounded-lg border border-[#e58f8f]/50 bg-[#050809]/40 px-4 py-3 text-sm text-[#f2a5a5]">
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                aria-busy={status === "loading"}
                className="inline-flex w-full items-center justify-center rounded-full bg-[#E7A0BC] px-8 py-3.5 text-sm font-semibold uppercase tracking-[0.2em] text-[#071715] transition-colors hover:bg-[#efb3c9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F2] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a2a23] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
              >
                {status === "loading" ? "Sending…" : "Send Message"}
              </button>
            </form>
          )}
        </div>

        {/* Bottles */}
        <div aria-hidden className="pointer-events-none relative mx-auto h-[300px] w-full max-w-sm sm:h-[340px] lg:h-[480px] lg:max-w-none">
          {BOTTLES.map((b, i) => (
            <div key={i} className="cs-bottle" style={v({ "--l": b.left, "--t": b.top, "--w": String(b.w), "--r": String(b.rot) })}>
              <div className={`cs-float ${b.float === "b" ? "cs-float-b" : ""}`} style={v({ "--d": b.d, "--dl": b.dl })}>
                <div ref={(el) => { nudgeRefs.current[i] = el; }}>
                  <Bottle scroll={b.scroll} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}