"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EYEBROW = "who am i?";
const BIO =
  "Hi, I'm Monisha, a Software Developer passionate about building digital products. From web applications and mobile apps to AI/ML and Web3 projects, I love bringing ideas to life.";

function W({ children }: { children: ReactNode }) {
    return (
        <span className="word inline-block overflow-hidden align-top">{children}</span>
    );
}

export default function AboutSection() {
    const containerRef = useRef<HTMLDivElement>(null);
    const eyebrowRef = useRef<HTMLParagraphElement>(null);
    const textRef = useRef<HTMLSpanElement>(null);
    const waveRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const ctx = gsap.context(() => {
            const eyebrowWords = eyebrowRef.current?.querySelectorAll(".word") ?? [];
            const textWords = textRef.current?.querySelectorAll(".word") ?? [];

            if (reduce) {
                gsap.set(eyebrowWords, { opacity: 1 });
                gsap.set(textWords, { opacity: 1, color: "#fff" });
                return;
            }

            // eyebrow: word-by-word entrance, once
            gsap.from(eyebrowWords, {
                opacity: 0,
                y: 14,
                duration: 0.5,
                stagger: 0.04,
                ease: "power2.out",
                scrollTrigger: { trigger: containerRef.current, start: "top 85%" },
            });

            // main text: black -> white per word, scrubbed by scroll position
            gsap.set(textWords, { color: "#050505" });
            gsap.to(textWords, {
                color: "#ffffff",
                stagger: 0.05,
                ease: "none",
                scrollTrigger: {
                    trigger: textRef.current,
                    start: "top 85%",
                    end: "bottom 45%",
                    scrub: 0.6,
                },
            });

        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative flex min-h-svh w-full flex-col items-center justify-center gap-8 overflow-hidden bg-[#050505] px-5 py-20 text-white sm:px-8 md:gap-10 md:p-16"
        >
            <p
                ref={eyebrowRef}
                className="mx-auto text-xs uppercase tracking-[0.3em] text-neutral-400 sm:text-sm sm:tracking-[0.4em]"
            >
                {EYEBROW.split(" ").map((w, i) => (
                    <W key={i}>{w}&nbsp;</W>
                ))}
            </p>

            <div className="flex w-full max-w-6xl justify-center">
                <span ref={textRef} className="text-[1.65rem] font-normal leading-[1.25] sm:text-4xl md:text-5xl lg:text-6xl lg:leading-[1.2]">
                    {BIO.split(" ").map((w, i) => (
                        <W key={i}>{w}&nbsp;</W>
                    ))}
                </span>
            </div>
        </div>
    );
}