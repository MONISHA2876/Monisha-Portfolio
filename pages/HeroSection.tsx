"use client";

import Header from "@/component/Header";
import PondBackground from "@/component/PondBackground";
import { ArrowDown } from "lucide-react";

export default function HeroSection() {
  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-hidden bg-[#050809] text-[#F5F5F2]">
      {/* Interactive koi pond (replaces the old blobs) */}
      <PondBackground />

      {/* Readability overlay: darkens the centre behind the text */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(5,8,9,0.6)_0%,rgba(5,8,9,0.2)_50%,transparent_75%)]" />

      {/* Bottom Fade */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/70" />

      {/* Grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col ">
        <Header />

        <main className="relative flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center sm:px-6 md:bottom-10 md:pb-0">
          <p className="mb-4 select-none text-xs uppercase tracking-[0.3em] text-neutral-400 sm:mb-6 sm:text-sm sm:tracking-[0.4em]">
            Software Engineer
          </p>

          <h1 className="text-6xl select-none font-bold leading-tight sm:text-6xl md:text-7xl lg:text-8xl">
            Hi, I'm Monisha
          </h1>

          <div className="mt-6 flex min-h-[7.5rem] items-start justify-center sm:min-h-[6rem] md:mt-8 md:h-20 md:min-h-0 md:items-center">
            <h2 className="font-light font-serif select-none text-neutral-300 sm:text-3xl md:text-4xl lg:text-5xl">
              <em>ideas,</em> taking shape
            </h2>
          </div>

        </main>

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 md:bottom-10">
            <div className="flex flex-col items-center">
                <span className="mb-3 text-[11px] uppercase select-none tracking-[0.4em] text-neutral-400">
                    Scroll
                </span>

                <ArrowDown
                    size={22}
                    strokeWidth={1.8}
                    className="text-neutral-400 scroll-indicator"
                />
            </div>
        </div>
      </div>
    </div>
  );
}