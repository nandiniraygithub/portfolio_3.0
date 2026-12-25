"use client";

import Image from "next/image";
import { Caveat, Patrick_Hand, Permanent_Marker } from "next/font/google";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { journey } from "@/data/journey";
import type { JourneyPhoto } from "@/data/types";
import { gsap, ScrollTrigger, useGSAP, registerGsap, MOTION_OK } from "@/lib/gsap";

registerGsap();

const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-marker", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-hand", display: "swap" });
const note = Patrick_Hand({ subsets: ["latin"], weight: "400", variable: "--font-note", display: "swap" });

type Stroke = { color: string; pts: [number, number][] };

const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.min(Math.max(v, lo), hi));

/** A polaroid that shows one cropped region of a larger photo. */
function Polaroid({ photo }: { photo: JourneyPhoto }) {
  const { crop, width, height } = photo;
  const ratio = (crop.w * width) / (crop.h * height);
  return (
    <figure
      className="wb__polaroid wb__drag"
      data-rot={photo.rot}
      style={{ left: photo.x, top: photo.y, "--rot": `${photo.rot}deg` } as CSSProperties}
    >
      <span className="wb__tape" aria-hidden="true" />
      <div className="wb__photo" style={{ aspectRatio: ratio }}>
        <Image
          src={photo.src}
          alt={photo.alt}
          width={width}
          height={height}
          sizes="(min-width: 900px) 600px, 360px"
          draggable={false}
          style={{
            width: `${100 / crop.w}%`,
            height: `${100 / crop.h}%`,
            left: `${(-crop.x / crop.w) * 100}%`,
            top: `${(-crop.y / crop.h) * 100}%`,
          }}
        />
      </div>
      <figcaption>{photo.caption}</figcaption>
    </figure>
  );
}

export default function Journey() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>([]);
  const topZ = useRef(10);
  const introDone = useRef(false);
  const visible = useRef(false);

  const [active, setActive] = useState(0);
  const [dark, setDark] = useState(true);
  const [drawing, setDrawing] = useState(false);
  const [hasInk, setHasInk] = useState(false);

  const step = journey[active];
  const go = useCallback((i: number) => setActive(((i % journey.length) + journey.length) % journey.length), []);

  // Entrance: the board plays once when it scrolls into view, then on every chapter change.
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(el);
        const play = () => {
          introDone.current = true;
          el.dataset.intro = "done";
          gsap.fromTo(q(".wb__story > *"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", stagger: 0.07 });
          gsap.fromTo(q(".wb__collage .wb__drag"), { y: -26, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.5)", stagger: 0.09, delay: 0.1 });
          gsap.fromTo(q("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out", stagger: 0.15, delay: 0.15 });
        };
        if (introDone.current) play();
        else ScrollTrigger.create({ trigger: el, start: "top 65%", once: true, onEnter: play });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [active], revertOnUpdate: true },
  );

  // Drag any sticky note or polaroid (mouse, pen and touch), kept inside the board.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    type Drag = { node: HTMLElement; sx: number; sy: number; ox: number; oy: number; x0: number; x1: number; y0: number; y1: number };
    let drag: Drag | null = null;

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const node = (e.target as Element).closest<HTMLElement>(".wb__drag");
      if (!node || !el.contains(node)) return;
      gsap.killTweensOf(node, "x,y,rotation");
      const r = node.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      const ox = Number(gsap.getProperty(node, "x")) || 0;
      const oy = Number(gsap.getProperty(node, "y")) || 0;
      drag = { node, sx: e.clientX, sy: e.clientY, ox, oy, x0: ox + b.left - r.left, x1: ox + b.right - r.right, y0: oy + b.top - r.top, y1: oy + b.bottom - r.bottom };
      node.style.zIndex = String(++topZ.current);
      node.classList.add("is-dragging");
      node.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      gsap.set(drag.node, {
        x: clamp(drag.ox + e.clientX - drag.sx, drag.x0, drag.x1),
        y: clamp(drag.oy + e.clientY - drag.sy, drag.y0, drag.y1),
      });
    };
    const up = () => {
      drag?.node.classList.remove("is-dragging");
      drag = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  // Left/Right arrows switch chapters, but only while the board is on screen and no form field has focus.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => { visible.current = entry.isIntersecting; }, { threshold: 0.5 });
    io.observe(el);
    const key = (e: KeyboardEvent) => {
      if (!visible.current || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % journey.length);
      else if (e.key === "ArrowLeft") setActive((i) => (i - 1 + journey.length) % journey.length);
    };
    window.addEventListener("keydown", key);
    return () => { io.disconnect(); window.removeEventListener("keydown", key); };
  }, []);

  // The nav picks its colour from data-nav, which changes with the board theme.
  useEffect(() => { window.dispatchEvent(new Event("scroll")); }, [dark]);

  // Doodle canvas: strokes are stored so they survive resizes.
  const redraw = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of strokes.current) {
      ctx.strokeStyle = s.color;
      ctx.beginPath();
      ctx.moveTo(...s.pts[0]);
      if (s.pts.length === 1) ctx.lineTo(s.pts[0][0], s.pts[0][1]);
      for (const p of s.pts.slice(1)) ctx.lineTo(p[0], p[1]);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    const c = canvas.current;
    const el = root.current;
    if (!c || !el) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = el.getBoundingClientRect();
      c.width = Math.round(width * dpr);
      c.height = Math.round(height * dpr);
      c.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [redraw]);

  const onInkDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    c.setPointerCapture(e.pointerId);
    strokes.current.push({ color: step.accent, pts: [[e.clientX - r.left, e.clientY - r.top]] });
    setHasInk(true);
    redraw();
  };
  const onInkMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = e.currentTarget.getBoundingClientRect();
    strokes.current.at(-1)?.pts.push([e.clientX - r.left, e.clientY - r.top]);
    redraw();
  };

  const eraseInk = () => {
    strokes.current = [];
    setHasInk(false);
    redraw();
  };

  const tidy = () => {
    const dur = window.matchMedia(MOTION_OK).matches ? 0.6 : 0;
    root.current?.querySelectorAll<HTMLElement>(".wb__drag").forEach((n) => {
      gsap.to(n, { x: 0, y: 0, rotation: Number(n.dataset.rot ?? 0), duration: dur, ease: "back.out(1.3)" });
    });
  };

  return (
    <section
      id="journey"
      ref={root}
      className={`wb ${marker.variable} ${hand.variable} ${note.variable}`}
      data-board={dark ? "dark" : "light"}
      data-nav={dark ? "dark" : "light"}
      data-tape={step.tape}
      data-intro="pending"
      aria-labelledby="journey-title"
      style={{ "--wb-accent": step.accent, "--wb-accent-ink": step.accentInk, "--wb-paper": step.paper } as CSSProperties}
    >
      <h2 id="journey-title" className="wb__sr">My journey: from classrooms to code in production</h2>

      {/* Faint background doodles */}
      <svg className="wb__bg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
        <path d="M95 145 L105 120 L115 145 L140 155 L115 165 L105 190 L95 165 L70 155 Z" strokeLinejoin="round" />
        <path d="M1320 180 C1345 160 1370 190 1345 210 C1320 230 1295 200 1320 180 Z" strokeDasharray="6 6" />
        <path d="M120 740 Q180 710 220 750 T320 740" strokeLinecap="round" />
        <path d="M1240 720 L1275 700 L1260 740 Z" strokeLinejoin="round" />
      </svg>

      <canvas
        ref={canvas}
        className={`wb__ink ${drawing ? "is-on" : ""}`}
        aria-hidden="true"
        onPointerDown={onInkDown}
        onPointerMove={onInkMove}
      />

      <div className="wb__inner">
        <div className="wb__top">
          <p className="wb__hint"><strong>My journey</strong> · drag the notes and photos around!</p>
          <div className="wb__tools">
            <button type="button" className="wb__btn" aria-pressed={drawing} onClick={() => setDrawing((d) => !d)}>
              <span aria-hidden="true">✏️</span> {drawing ? "Drawing on" : "Doodle mode"}
            </button>
            {hasInk && (
              <button type="button" className="wb__btn wb__btn--warn" onClick={eraseInk}>
                Erase ink
              </button>
            )}
            <button type="button" className="wb__btn" onClick={tidy}>
              <span aria-hidden="true">↺</span> Tidy board
            </button>
            <button type="button" className="wb__btn" onClick={() => setDark((d) => !d)}>
              <span aria-hidden="true">{dark ? "☀️" : "🌙"}</span> {dark ? "Light mode" : "Dark mode"}
            </button>
          </div>
        </div>

        <div className="wb__stage">
          <div className="wb__content" key={step.id}>
            <div className="wb__story">
              <p className="wb__meta">
                {step.kicker} · {step.period}
                <svg viewBox="0 0 260 56" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    data-draw
                    pathLength={1}
                    strokeDasharray={1}
                    d="M 18 32 C 8 10, 120 2, 238 14 C 262 18, 255 46, 212 50 C 125 56, 12 50, 14 28 C 16 14, 70 8, 125 9"
                  />
                </svg>
              </p>

              <div className="wb__titlewrap">
                <h3 className="wb__title">{step.title}</h3>
                <svg viewBox="0 0 320 18" preserveAspectRatio="none" aria-hidden="true">
                  <path data-draw pathLength={1} strokeDasharray={1} d="M 4 12 Q 55 2, 105 11 T 210 10 T 316 8" />
                </svg>
              </div>

              <div className="wb__sticky wb__drag" data-rot={-1} style={{ "--rot": "-1deg" } as CSSProperties}>
                <span className="wb__tape" aria-hidden="true" />
                <p className="wb__body">{step.body}</p>
                {step.tags && (
                  <ul className="wb__tags">
                    {step.tags.map((t) => <li key={t}>#{t}</li>)}
                  </ul>
                )}
                <svg className="wb__arrow" viewBox="0 0 90 60" aria-hidden="true">
                  <path data-draw pathLength={1} strokeDasharray={1} d="M 4 32 Q 40 8, 78 28 M 66 18 L 80 28 L 65 38" />
                </svg>
              </div>
            </div>

            <div className="wb__collage">
              {step.photos.map((p) => <Polaroid key={p.caption} photo={p} />)}
              <div
                className="wb__mini wb__drag"
                data-rot={step.note.rot}
                style={{ left: step.note.x, top: step.note.y, background: step.note.paper, "--rot": `${step.note.rot}deg` } as CSSProperties}
              >
                <span className="wb__tape" aria-hidden="true" />
                <p>{step.note.text}</p>
              </div>
            </div>
          </div>
        </div>

        <nav className="wb__tray" aria-label="Journey chapters">
          <button type="button" className="wb__arrowbtn" aria-label="Previous chapter" onClick={() => go(active - 1)}>←</button>
          {journey.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="wb__tab"
              aria-current={i === active ? "step" : undefined}
              aria-label={`Chapter ${i + 1}: ${s.tab}`}
              onClick={() => go(i)}
            >
              0{i + 1}<span className="wb__tablabel"> {s.tab}</span>
            </button>
          ))}
          <button type="button" className="wb__arrowbtn" aria-label="Next chapter" onClick={() => go(active + 1)}>→</button>
        </nav>
        <p className="wb__sr" aria-live="polite">Chapter {active + 1} of {journey.length}: {step.title}</p>
      </div>
    </section>
  );
}
