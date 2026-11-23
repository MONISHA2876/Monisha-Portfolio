"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";

const links = [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" },
];

export default function Header() {
    const [open, setOpen] = useState(false);

    return (
        <header className="relative z-50 mx-3 my-3 sm:mx-6 lg:mx-16 lg:my-4">
            <div className="flex items-center justify-between rounded-full border border-slate-800 bg-black/30 py-2 pl-2 pr-3 text-white backdrop-blur-md sm:pr-4 lg:pr-8">
                {/* Brand */}
                <a href="#home" className="flex items-center gap-1">
                    <div className="flex items-end">
                        <Image
                            src="/dp.png"
                            alt="Monisha Singh"
                            width={50}
                            height={50}
                            className="h-10 w-10 rounded-full object-cover sm:h-[50px] sm:w-[50px]"
                        />
                        <div className="animate-blink relative right-4 h-3 w-3 rounded-full bg-green-400 sm:right-5" />
                    </div>
                    <span className="-ml-2 text-base sm:text-xl">Monisha Singh</span>
                </a>

                {/* Desktop nav */}
                <nav className="hidden lg:block">
                    <ul className="flex items-center space-x-6">
                        {links.map((l) => (
                            <li key={l.href}>
                                <a href={l.href} className="hover:underline">
                                    {l.label}
                                </a>
                            </li>
                        ))}
                        <li>
                            <a
                                href="/resume/Monisha_Singh_Resume.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-full border border-neutral-700 px-5 py-2 text-[15px] transition hover:bg-white hover:text-black"
                            >
                                Resume ↗
                            </a>
                        </li>
                    </ul>
                </nav>

                {/* Mobile toggle */}
                <button
                    type="button"
                    aria-label={open ? "Close menu" : "Open menu"}
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-700 lg:hidden"
                >
                    {open ? <X size={20} /> : <Menu size={20} />}
                </button>
            </div>

            {/* Mobile menu */}
            {open && (
                <nav className="absolute left-0 right-0 top-full mt-2 rounded-3xl border border-slate-800 bg-black/90 p-4 text-white backdrop-blur-xl lg:hidden">
                    <ul className="flex flex-col">
                        {links.map((l) => (
                            <li key={l.href}>
                                <a
                                    href={l.href}
                                    onClick={() => setOpen(false)}
                                    className="block rounded-xl px-4 py-3 text-lg hover:bg-white/10"
                                >
                                    {l.label}
                                </a>
                            </li>
                        ))}
                        <li className="mt-2">
                            <a
                                href="/resume/Monisha_Singh_Resume.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block rounded-full border border-neutral-700 px-5 py-3 text-center transition hover:bg-white hover:text-black"
                            >
                                Resume ↗
                            </a>
                        </li>
                    </ul>
                </nav>
            )}
        </header>
    );
}