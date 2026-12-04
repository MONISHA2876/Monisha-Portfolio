"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";

export default function AutoHideHeader() {
  const [visible, setVisible] = useState(true);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollY = useRef(0);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hideHeader = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        if (!headerRef.current?.matches(":hover")) {
          setVisible(false);
        }
      }, 2500);
    };

    const showHeader = () => {
      setVisible(true);
      hideHeader();
    };

    // Desktop: Reveal when cursor reaches the top
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientY <= 80) {
        showHeader();
      }
    };

    // Mobile: Reveal when tapping near the top
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches[0].clientY <= 100) {
        showHeader();
      }
    };

    // Reveal when scrolling up, hide when scrolling down
    const handleScroll = () => {
      const currentY = window.scrollY;

      if (currentY < 50) {
        showHeader();
      } else if (currentY < lastScrollY.current) {
        setVisible(true);
        hideHeader();
      } else if (currentY > lastScrollY.current + 5) {
        setVisible(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    hideHeader();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("scroll", handleScroll);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="z-100 sticky top-0 h-0 overflow-visible">
      <div
        ref={headerRef}
        onMouseEnter={() => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }
          setVisible(true);
        }}
        onMouseLeave={() => {
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

          timeoutRef.current = setTimeout(
            () => setVisible(false),
            2500
          );
        }}
        className={`
          transition-transform duration-1000
          ease-[cubic-bezier(0.22,1,0.36,1)]
          will-change-transform
          ${
            visible
              ? "translate-y-0 pointer-events-auto"
              : "-translate-y-[120%] pointer-events-none"
          }
        `}
      >
        <Header />
      </div>
    </div>
  );
}