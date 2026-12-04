"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import Image from "next/image";

/*
  Theme (matches the sea-glass bottle):
    deep sea   #0b1e23  page background
    lagoon     #143a41  soft glow / raised panels (#0f2a30)
    sea glass  #bfebd7  borders, hairlines, muted accents (used at low opacity)
    foam       #e8f3ec  headings
    mist       #9db8b0  body copy
    parchment  #e6d9b5  labels, button text
    ribbon     #E7A0BC  hover accent
*/

type Project = {
  title: string;
  description: string;
  image: string;
  category?: string;
  year?: string;
  link?: string;
};

const projects: Project[] = [
  {
    title: "Stock Market Dashboard",
    description: "A clean stock market dashboard that brings market data, price movements, watchlists, and financial insights together in one place.",
    image: "/Projects/stock_market.png",
    category: "Web Development",
    year: "2026",
    link: "https://stock-market-app-six-beige.vercel.app/"
  },
  {
    title: "SaaS Audit",
    description: "A client-side SaaS audit tool that identifies underused subscriptions, uncovers cost-saving opportunities, and generates AI-powered executive insights.",
    image: "/Projects/saas.png",
    category: "SaaS / AI",
    year: "2026",
    link: "https://ai-spend-audit-xi-five.vercel.app/"
  },
  {
    title: "StudyPal",
    description: "StudyPal is your personal study companion, a React Native + Expo app that helps you organize daily tasks, beat procrastination with Pomodoro timers, and build better study habits, one session at a time.",
    image: "/Projects/studypal.png",
    category: "Mobile",
    year: "2026",
    link: "https://github.com/MONISHA2876/StudyPal"
  },
  {
    title: "BlockAid Nexus",
    description: "ReliefProof is a full-stack MVP showing how blockchain-style logging and simple AI rules can improve transparency in disaster relief.",
    image: "/Projects/blockaid.jpeg",
    category: "Web3",
    year: "2026",
    link: "https://github.com/MONISHA2876/BLOCKAID-NEXUS"
  },
];

export function ViewProjectsButton( {text}: {text: string}) {
  return (
    <a href="https://github.com/MONISHA2876?tab=repositories" target="_blank" rel="noopener noreferrer">
      <button
        type="button"
        className="group flex items-center gap-3 border-b border-[#bfebd7]/40 pb-2 text-[11px] uppercase tracking-[0.16em] text-[#e6d9b5] transition-colors duration-300 hover:border-[#E7A0BC] hover:text-[#E7A0BC]"
      >
        <span>{text}</span>

      <span className="transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </button>
    </a>
  );
}

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="flex h-svh w-screen shrink-0 items-center justify-center border-2 border-l-0 border-[#bfebd7]/12 px-5 sm:px-8 md:w-[50vw] lg:px-12">
      <a
        href={project.link ?? "#"}
        target={project.link ? "_blank" : undefined}
        rel={project.link ? "noopener noreferrer" : undefined}
        className="group block w-full max-w-200"
      >
        {/* Image */}
        <motion.div
          initial={
            { opacity: 0, y: 60 }
          }
          whileInView={
            { opacity: 1, y: 0 }
          }
          viewport={{
            once: false,
            amount: 0.35,
          }}
          transition={{
            duration: 0.5,
            ease: "linear",
            delay: 0,
          }}
          className="relative w-full overflow-hidden rounded-[7px] ring-1 ring-[#bfebd7]/20 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
        >
          <Image
            width={800}
            height={600}
            priority={index === 0}
            quality={100}
            src={project.image}
            alt={project.title}
            className={`aspect-[1.55/1] w-full object-cover object-left brightness-[0.92] transition duration-700 group-hover:brightness-100 ${
              shouldReduceMotion ? "" : "group-hover:scale-[1.025]"
            }`}
          />

          {/* Inner border */}
          <div className="pointer-events-none absolute inset-[5%] border border-[#bfebd7]/30" />
        </motion.div>

        {/* Content */}
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 45 }
          }
          whileInView={
            shouldReduceMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: 0 }
          }
          viewport={{
            once: false,
            amount: 0.35,
          }}
          transition={{
            duration: 0.8,
            delay: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-4 flex flex-col items-start justify-between gap-5 md:mt-6 md:flex-row md:gap-8"
        >
          {/* Title + Description */}
          <div className="md:max-w-[60%]">
            <h3 className="text-xl font-normal leading-tight tracking-tight text-[#e8f3ec] sm:text-2xl md:text-3xl">
              {project.title}
            </h3>

            <p className="mt-2 max-w-md text-sm leading-[1.4] text-[#9db8b0] md:mt-3 md:text-base">
              {project.description}
            </p>
          </div>

          {/* Explore Project */}
          <div className="shrink-0 md:pt-1">
            <div className="flex min-w-37.5 items-center justify-between gap-6 border-b border-[#bfebd7]/35 pb-3 text-[11px] uppercase tracking-[0.12em] text-[#e6d9b5] transition-colors duration-300 group-hover:border-[#E7A0BC] group-hover:text-[#E7A0BC]">
              <span>Explore Project</span>

              <span className="text-base leading-none transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
          </div>
        </motion.div>
      </a>
    </div>
  );
}

/* ---------- Phones: stacked cards that slide over each other ---------- */
function StackCard({ project, index }: { project: Project; index: number }) {
  return (
    <div
      className="sticky w-screen"
      style={{ top: `${ 28 + index * 14}px` }}
    >
      <a
        href={project.link ?? "#"}
        target={project.link ? "_blank" : undefined}
        rel={project.link ? "noopener noreferrer" : undefined}
        className="group flex min-h-[calc(100svh-120px)] flex-col border-2 w-screen border-[#bfebd7]/15 bg-[#050809] p-4 shadow-[0_-12px_30px_-12px_rgba(0,0,0,0.6)]"
      >
        <div className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#bfebd7]/50">
          <span>{String(index + 1).padStart(2, "0")}</span>
          <span>
            {project.category}
            {project.year ? ` · ${project.year}` : ""}
          </span>
        </div>

        <div className="relative w-full overflow-hidden ring-1 ring-[#bfebd7]/20">
          <Image
            width={800}
            height={600}
            quality={90}
            priority={index === 0}
            src={project.image}
            alt={project.title}
            className="aspect-[1.55/1] w-full object-cover object-left brightness-[0.92]"
          />
          <div className="pointer-events-none absolute inset-[5%] border border-[#bfebd7]/30" />
        </div>

        <h3 className="mt-5 text-2xl font-normal leading-tight tracking-tight text-[#e8f3ec]">
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-[1.45] text-[#9db8b0]">
          {project.description}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between border-b border-[#bfebd7]/35 pb-3 text-[11px] uppercase tracking-[0.12em] text-[#e6d9b5]">
            <span>Explore Project</span>
            <span className="text-base leading-none">→</span>
          </div>
        </div>
      </a>
    </div>
  );
}

function MobileStack() {
  return (
    <div className="bg-[#0b1e23] bg-[radial-gradient(ellipse_at_50%_0%,#143a41_0%,transparent_60%)] pb-24 md:hidden">
      <div className="flex flex-col items-center gap-5 pt-4 text-center h-[50vh]">
        <h3 className="text-4xl font-normal leading-tight tracking-tight text-[#e8f3ec]">
          Selected Work<br />& explorations
        </h3>
        <ViewProjectsButton text="View All Projects" />
      </div>

      <div className="flex flex-col gap-6">
        {projects.map((project, i) => (
          <StackCard key={project.title} project={project} index={i} />
        ))}
      </div>

      <div className="flex flex-col items-center pt-16 text-center">
        <h3 className="mb-6 text-xl font-normal leading-tight tracking-tight text-[#e8f3ec]/90">
          A collection of digital products,<br /> & explorations shaped by<br />technology & curiosity.
        </h3>
        <ViewProjectsButton text="View All Projects" />
      </div>
    </div>
  );
}

export default function SelectedWork() {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;

    if (!section || !sticky || !track) return;

    let ticking = false;

    const measure = () => {
      const viewW = sticky.clientWidth;
      const viewH = sticky.clientHeight;
      const travel = Math.max(track.scrollWidth - viewW, 0);
      section.style.height = `${travel + viewH}px`;
    };

    const updateTrack = () => {
      ticking = false;

      const viewW = sticky.clientWidth;
      const viewH = sticky.clientHeight;
      const travel = Math.max(track.scrollWidth - viewW, 0);
      const scrollableDistance = section.offsetHeight - viewH;

      if (scrollableDistance <= 0) {
        track.style.transform = "translate3d(0, 0, 0)";
        return;
      }

      const sectionTop = window.scrollY + section.getBoundingClientRect().top;
      const currentScroll = window.scrollY - sectionTop;

      const progress = Math.min(Math.max(currentScroll / scrollableDistance, 0), 1);

      track.style.transform = `translate3d(${-(progress * travel)}px, 0, 0)`;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateTrack);
        ticking = true;
      }
    };

    const onResize = () => {
      measure();
      updateTrack();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    const ro = new ResizeObserver(onResize);
    ro.observe(track);

    onResize();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, []);

  return (
    <>
    <MobileStack />
    <section
      ref={sectionRef}
      className="relative hidden h-[400vh] w-full bg-[#050809]  text-[#e8f3ec] md:block"
    >
      {/* Sticky viewport */}
      <div ref={stickyRef} className="sticky top-0 h-svh w-full overflow-hidden">
        {/* Horizontal track */}
        <div ref={trackRef} className="flex h-svh w-max will-change-transform">
          <div className="flex h-svh w-screen shrink-0 flex-col items-center justify-center gap-6 border-2 border-[#bfebd7]/12 px-6 text-center md:w-[50vw] md:gap-4">
            <h3 className="text-4xl font-normal leading-tight tracking-tight text-[#e8f3ec] md:text-5xl lg:text-6xl">
              Selected Work<br />& explorations
            </h3>
            <ViewProjectsButton text="View All Projects" />
          </div>

          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} index={i} />
          ))}

          <div className="flex h-svh w-screen shrink-0 flex-col items-center justify-center border-2 border-l-0 border-[#bfebd7]/12 p-6 sm:p-10 md:w-[50vw]">
            <h3 className="mb-8 text-center text-xl font-normal leading-tight tracking-tight text-[#e8f3ec]/90 md:text-2xl lg:text-3xl">
              A collection of digital products,<br /> & explorations shaped by<br />technology & curiosity.
            </h3>
            <ViewProjectsButton text="View All Projects" />
          </div>
        </div>
      </div>
    </section>
    </>
  );
}