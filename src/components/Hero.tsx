"use client";

import Link from "next/link";
import { useRef } from "react";
import { profile } from "@/data/profile";
import { gsap, useGSAP, registerGsap, MOTION_OK } from "@/lib/gsap";
import { Chars } from "./Split";

registerGsap();

/** Original sticker: a cheerful sun with a face. */
function Sun() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="sun">
      <g fill="#ff5c00">
        {Array.from({ length: 12 }).map((_, i) => (
          <path key={i} d="M60 4 L70 26 L50 26 Z" transform={`rotate(${i * 30} 60 60)`} strokeLinejoin="round" stroke="#ff5c00" strokeWidth="6" />
        ))}
        <circle cx="60" cy="60" r="36" />
      </g>
      <circle cx="60" cy="60" r="29" fill="#ffd23f" />
      <circle cx="48" cy="68" r="5" fill="#ff7a59" opacity=".7" />
      <circle cx="73" cy="68" r="5" fill="#ff7a59" opacity=".7" />
      <path d="M45 54 q4 -5 8 0 M66 54 q4 -5 8 0" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 71 q8 7 16 0" fill="none" stroke="#1a1a1a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Original sticker: round badge, ring text + a tiny laptop. */
function Badge() {
  const text = "* Frontend * Node.js * Full-stack ";
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="badge">
      <defs>
        <path id="badge-circle" d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
      </defs>
      <circle cx="100" cy="100" r="98" fill="#bfa98c" />
      <g className="badge__ring">
        <text fontSize="19" fontWeight="700" fill="#2f5d3a" fontFamily="var(--font-b)">
          <textPath href="#badge-circle" textLength="435" lengthAdjust="spacing">{text}</textPath>
        </text>
      </g>
      <g transform="translate(100 100)">
        <rect x="-30" y="-24" width="60" height="38" rx="5" fill="#1a1a1a" />
        <rect x="-26" y="-20" width="52" height="30" rx="2" fill="#ffd23f" />
        <path d="M-9 -9 l-7 5 7 5 M9 -9 l7 5 -7 5 M3 -12 l-6 14" stroke="#1a1a1a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-38 18 h76 l-6 8 h-64 z" fill="#1a1a1a" />
      </g>
    </svg>
  );
}

/** Original scalloped scroll button. */
function ScrollButton() {
  return (
    <a href="#intro" className="scroll-btn hero__fade" aria-label="Scroll to intro">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="scroll-btn__shape">
        <g fill="currentColor">
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={50 + 36 * Math.cos(a)} cy={50 + 36 * Math.sin(a)} r="13" />;
          })}
          <circle cx="50" cy="50" r="38" />
        </g>
      </svg>
      <span className="scroll-btn__arrow" aria-hidden="true">↓</span>
    </a>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
        tl.fromTo(q(".char"), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 0.9, stagger: 0.045 }, 0.1)
          .fromTo(q(".hero__title .line-inner"), { yPercent: 115, y: 0 }, { yPercent: 0, y: 0, duration: 1.3, stagger: 0.12 }, 0.3)
          .fromTo(q(".hero__fade"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.8)
          .fromTo(q(".sticker"), { scale: 0, rotate: -40, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 1, ease: "back.out(1.6)", stagger: 0.15 }, 0.7);

        // Subtle opposing drift of the title lines on scroll.
        const lines = q(".hero__title .line");
        lines.forEach((line, i) => {
          gsap.to(line, {
            xPercent: i % 2 ? 2.5 : -2.5,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          });
        });

        // Stickers float toward the pointer (fine pointers only).
        const cleanups: (() => void)[] = [];
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          const stickers = q(".sticker") as HTMLElement[];
          const movers = stickers.map((el, i) => ({
            x: gsap.quickTo(el, "x", { duration: 1, ease: "power3" }),
            y: gsap.quickTo(el, "y", { duration: 1, ease: "power3" }),
            k: i ? 28 : -22,
          }));
          const onMove = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            movers.forEach((m) => { m.x(nx * m.k); m.y(ny * m.k); });
          };
          root.current?.addEventListener("pointermove", onMove);
          const el = root.current;
          cleanups.push(() => el?.removeEventListener("pointermove", onMove));
        }
        return () => cleanups.forEach((c) => c());
      });
    },
    { scope: root },
  );

  const { availability } = profile;
  const [first, ...rest] = profile.name.toUpperCase().split(" ");

  return (
    <section ref={root} className="hero grain" data-nav="dark" aria-labelledby="hero-title">
      <div className="hero__stage">
        <h1 id="hero-title" className="hero__title" aria-label={`${profile.name} — ${profile.heroTitle.join(" ")}`}>
          <span className="hero__name" aria-hidden="true">
            <span className="sticker sticker--sun"><Sun /></span>
            <Chars text={first} />
            {rest.length > 0 && <> <Chars text={rest.join(" ")} /></>}
          </span>
          <span className="line" aria-hidden="true"><span className="line-inner">{profile.heroTitle[0]}</span></span>
          {profile.heroTitle.slice(1).map((l) => (
            <span className="line line--full" key={l} aria-hidden="true"><span className="line-inner">{l}</span></span>
          ))}
        </h1>
        <span className="sticker sticker--badge"><Badge /></span>
        <ScrollButton />
      </div>

      <div className="hero__bar hero__fade">
        {availability.open && (
          <span className="status" role="status"><i aria-hidden="true" /> {availability.pill}</span>
        )}
        <div className="hero__btns">
          <Link href="/work" className="btn btn--accent btn--sm">See my work →</Link>
          <Link href="/contact" className="btn btn--light btn--sm">Hire me</Link>
        </div>
      </div>
    </section>
  );
}
