"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/types";
import { accentVars } from "./ProjectCard";

/** 3D carousel: the active project sits in front, the others tilt back to either side. */
export default function ProjectsCarousel({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(0);
  const n = projects.length;
  const root = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const step = (d: number) => setActive((i) => (i + d + n) % n);

  // Arrow keys work while the carousel is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      const r = root.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      setActive((i) => (i + (e.key === "ArrowLeft" ? -1 : 1) + n) % n);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n]);

  return (
    <div className="pc" ref={root} role="group" aria-roledescription="carousel" aria-label="Projects">
      <div
        className="pc-stage"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        {projects.map((p, i) => {
          // position relative to the active card, wrapped so the carousel loops
          let o = (i - active + n) % n;
          if (o > n / 2) o -= n;
          const image = p.thumbnail ?? p.cover;
          return (
            <Link
              href={`/work/${p.slug}`}
              draggable={false}
              key={p.slug}
              className={`pc-card ${o === 0 ? "is-active" : ""}`}
              style={
                {
                  "--x": `${o * 98}%`,
                  "--ry": `${o * -38}deg`,
                  "--z": o === 0 ? "60px" : "-120px",
                  "--s": o === 0 ? 1 : 0.82,
                  zIndex: 10 - Math.abs(o),
                  opacity: Math.abs(o) > 1 ? 0 : 1,
                  pointerEvents: Math.abs(o) > 1 ? "none" : undefined,
                } as CSSProperties
              }
              tabIndex={Math.abs(o) > 1 ? -1 : undefined}
              // The front card opens its case study; a side card first rotates to the front.
              // Modified clicks (open in new tab) are left to the browser.
              onClick={(e) => {
                if (o === 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                setActive(i);
              }}
              aria-label={o === 0 ? `Open the ${p.title} case study` : `Show ${p.title}`}
              aria-current={o === 0}
            >
              <span className="pc-media">
                {image && <Image src={image.src} alt="" fill sizes="(max-width: 800px) 240px, 420px" />}
              </span>
              <span className="pc-cap">{p.title}</span>
            </Link>
          );
        })}
      </div>

      <div className="pc-nav">
        <button type="button" className="pc-prev" onClick={() => step(-1)}>Prev</button>
        <button type="button" className="pc-next" onClick={() => step(1)}>Next</button>
      </div>

      {/* Every description shares one grid cell, so the page never jumps between projects. */}
      <div className="pc-infos" aria-live="polite">
        {projects.map((p, i) => (
          <article key={p.slug} className={`pc-info ${i === active ? "is-active" : ""}`} style={accentVars(p)}>
            <span className="pc-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
            <div className="pc-anim">
              <h3>{p.title}</h3>
              <ul className="pills">
                {p.year && <li className="pill">{p.year}</li>}
                {p.type && <li className="pill">{p.type}</li>}
                {p.stack?.slice(0, 3).map((s) => <li className="pill" key={s}>{s}</li>)}
                {p.status === "draft" && <li className="pill pill--draft">Details coming soon</li>}
              </ul>
              <p>{p.summary}</p>
              <div className="pc-links">
                <Link href={`/work/${p.slug}`} className="btn">
                  Explore case study <span aria-hidden="true">→</span>
                </Link>
                {p.links?.live && <a className="btn btn--sm" href={p.links.live} target="_blank" rel="noreferrer">View live →</a>}
                {p.links?.github && <a className="btn btn--sm" href={p.links.github} target="_blank" rel="noreferrer">GitHub →</a>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
