"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Mail } from "lucide-react";
import LakeBedBackground from "./LakeBedBackground";

// TODO-free config: replace these three values with your real details.
const EMAIL = "monisha@example.com";
const GITHUB = "https://github.com/your-username";
const LINKEDIN = "https://www.linkedin.com/in/your-username";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.79 2.66 4.79 6.12V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.59V21h-4V9.75Z" />
    </svg>
  );
}

const socials = [
  { label: "GitHub", href: GITHUB, icon: <GithubIcon />, external: true },
  { label: "LinkedIn", href: LINKEDIN, icon: <LinkedinIcon />, external: true },
  { label: "Email", href: `mailto:${EMAIL}`, icon: <Mail size={20} strokeWidth={1.8} />, external: false },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  // Only create the footer's WebGL context once the footer is about to scroll into view,
  // so it can never compete with the hero's pond for GPU time or startup work.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer
      ref={ref}
      id="footer"
      className="isolate flex h-screen w-full flex-col  bg-[#050809] text-[#F5F5F2] contain-paint"
    >
      {/* Must be a direct child: it listens for sand clicks on this footer */}
      {near && <LakeBedBackground />}

      {/* Keeps text readable over the lit sand */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(5,8,9,0.55)_0%,rgba(5,8,9,0.15)_55%,transparent_80%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />

      <div className="relative z-10 mx-auto h-screen flex w-full max-w-6xl flex-1 flex-col px-5 pb-8 pt-24 sm:px-8 md:pt-32 [text-shadow:0_2px_18px_rgba(0,0,0,0.6)]">
        {/* CTA */}
        <div className="flex flex-1 flex-col items-start">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-neutral-400 sm:text-sm sm:tracking-[0.4em] select-none">
            THAT'S ALL FOR YOU 🌸
          </p>
          <h2 className="text-4xl font-bold select-none leading-tight md:text-6xl">
            Enjoyed swimming
          </h2>
          <h2 className="text-4xl font-bold select-none leading-tight md:text-6xl">
            around?
          </h2>
          <h2 className="text-xl font-serif select-none leading-tight text-neutral-400 md:text-3xl">
            <em>let's build something meaningful together</em>
          </h2>
        </div>

        {/* Links row */}
        <div className="mt-16 flex flex-col items-center gap-8 border-t border-white/30 pt-8 md:flex-row md:justify-between">
          <h2 className="text-base sm:text-xl select-none">
            Monisha Singh
          </h2>

          <div className="flex items-center gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/30 text-neutral-300 backdrop-blur-sm transition-colors hover:border-[#E7A0BC]/70 hover:text-[#E7A0BC]"
              >
                {s.icon}
              </a>
            ))}
            <a
              href="#home"
              aria-label="Back to top"
              className="ml-2 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/30 text-neutral-300 backdrop-blur-sm transition-colors hover:border-[#E7A0BC]/70 hover:text-[#E7A0BC]"
            >
              <ArrowUp size={18} strokeWidth={1.8} />
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center select-none justify-between gap-2 text-xs text-neutral-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} • Made with ♥️</p>
          <p className="tracking-[0.2em] text-neutral-500">TOUCH THE LAKE BED</p>
        </div>
      </div>
    </footer>
  );
}