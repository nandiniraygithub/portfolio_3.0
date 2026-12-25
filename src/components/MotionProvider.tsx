"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, registerGsap, MOTION_OK } from "@/lib/gsap";

/**
 * One place that wires up site-wide scroll motion from data attributes:
 *   data-reveal="up|fade|image|lines"  (+ data-delay="0.15")
 *   data-parallax="0.08"
 * Everything is transform/opacity (plus a clip-path on images) and is skipped
 * entirely for visitors who prefer reduced motion — CSS never hides content in that case.
 */
export default function MotionProvider() {
  const pathname = usePathname();

  // Nav colour follows whichever section sits behind it (works with reduced motion too).
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".nav");
    if (!nav) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = 38;
      const hit = [...document.querySelectorAll<HTMLElement>("[data-nav]")].find((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      });
      nav.dataset.theme = hit?.dataset.nav === "light" ? "light" : "dark";
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => {
    registerGsap();
    let mm: gsap.MatchMedia | undefined;

    // Wait until React has finished hydrating the page body, so GSAP's inline
    // styles can't collide with hydration.
    const start = () => {
      mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const kind = el.dataset.reveal;
        const delay = Number(el.dataset.delay ?? 0);
        const scrollTrigger = { trigger: el, start: "top 90%", once: true };

        if (kind === "lines") {
          gsap.fromTo(
            el.querySelectorAll(".line-inner"),
            { yPercent: 110, y: 0 },
            { yPercent: 0, y: 0, duration: 1.1, ease: "power4.out", stagger: 0.1, delay, scrollTrigger },
          );
        } else if (kind === "image") {
          gsap.fromTo(
            el,
            { clipPath: "inset(0 0 100% 0)" },
            { clipPath: "inset(0 0 0% 0)", duration: 1.2, ease: "power4.inOut", delay, scrollTrigger },
          );
        } else if (kind === "fade") {
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out", delay, scrollTrigger });
        } else {
          gsap.fromTo(
            el,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", delay, scrollTrigger },
          );
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const s = Number(el.dataset.parallax) || 0.07;
        gsap.fromTo(
          el,
          { yPercent: -s * 100 },
          {
            yPercent: s * 100,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      // Layout can shift once fonts and images arrive.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);
      return () => window.removeEventListener("load", refresh);
      });
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const handle = w.requestIdleCallback
      ? w.requestIdleCallback(start, { timeout: 800 })
      : window.setTimeout(start, 150);
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      mm?.revert();
    };
  }, [pathname]);

  return null;
}
