"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { profile } from "@/data/profile";
import { techGroups } from "@/data/stack";
import { createControls, JUMP_KEYS } from "./controls";
import { createGame, draw, HEIGHT, jump, logoColor, logoPath, score, step, TOTAL, WIDTH, type Game } from "./game";
import { ASPECT, SCREEN_BOX } from "./layout";

// Three.js is only downloaded when the section is close to the screen.
const MacScene = dynamic(() => import("./MacScene"), {
  ssr: false,
  loading: () => <p className="mac__status">Booting…</p>,
});

/** If WebGL can't start, say so. The game and the list still work. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p className="mac__status">The 3D computer can’t be drawn in this browser.</p> : this.props.children;
  }
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const useReducedMotion = () =>
  useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

const title = `${profile.name} — Tech library`.toUpperCase();

// The best score stays in this visitor's browser. Storage can be blocked, so failures are ignored.
const BEST_KEY = "byte-run-best";
function readBest() {
  try {
    return Math.max(0, Math.floor(Number(localStorage.getItem(BEST_KEY)) || 0));
  } catch {
    return 0;
  }
}
function saveBest(best: number) {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {}
}

/** A button that counts as pressed for as long as it is held, by pointer or keyboard. */
function Pad({ className = "", label, onPress, children }: {
  className?: string;
  label?: string;
  onPress: (down: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`mac__pad ${className}`}
      aria-label={label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onPress(true);
      }}
      onPointerUp={() => onPress(false)}
      onPointerCancel={() => onPress(false)}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onPress(true);
      }}
      onKeyUp={() => onPress(false)}
      onBlur={() => onPress(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** `children` is the section heading: beside the computer on wide screens, above it on small ones. */
export default function MacPlayer({ children }: { children: ReactNode }) {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [best, setBest] = useState(0);
  const [lastScore, setLastScore] = useState<number | null>(null); // set while "game over" shows
  // With reduced motion nothing moves until the visitor asks for it.
  const [wanted, setPlaying] = useState<boolean | null>(null);
  const reduced = useReducedMotion();
  const playing = wanted ?? !reduced;
  const [collected, setCollected] = useState<string[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);
  const controls = useRef(createControls());
  const seen = useRef(0); // how much of the computer is on screen, 0–1
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<Game | null>(null);
  const running = useRef(false); // is the loop going?
  const tapHandled = useRef(false);
  const getGame = useCallback(() => (game.current ??= createGame(readBest())), []);

  // Create the 3D canvas when the section approaches, and run the game only while it is on screen.
  // The cleanup also runs when Next keeps this page hidden after navigation, so returning gets a
  // fresh WebGL canvas instead of a dead one.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const loader = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      setBest(getGame().best);
    }, { rootMargin: "400px" });
    const watcher = new IntersectionObserver(([e]) => {
      seen.current = e.intersectionRatio;
      setVisible(e.intersectionRatio >= 0.2);
    }, { threshold: [0, 0.2, 0.6] });
    loader.observe(el);
    watcher.observe(el);
    return () => {
      loader.disconnect();
      watcher.disconnect();
      setNear(false);
      setVisible(false);
    };
  }, [getGame]);

  const paint = useCallback(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const width = Math.round(el.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    if (!width) return;
    if (el.width !== width) {
      el.width = width;
      el.height = Math.round((width * HEIGHT) / WIDTH);
    }
    ctx.setTransform(el.width / WIDTH, 0, 0, el.height / HEIGHT, 0, 0);
    const font = getComputedStyle(document.body).getPropertyValue("--font-d").trim() || "sans-serif";
    draw(ctx, getGame(), font, title);
  }, [getGame]);

  // keep the still picture sharp when the size or the fonts change
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const observer = new ResizeObserver(paint);
    observer.observe(el);
    document.fonts.ready.then(paint);
    return () => observer.disconnect();
  }, [paint]);

  // the game loop
  useEffect(() => {
    if (!playing || !visible) return;
    running.current = true;
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      const g = getGame();
      const { hit, tool } = step(g, dt);
      if (tool) setCollected((c) => [...c, tool.name]);
      if (hit && g.phase === "over") {
        saveBest(g.best);
        setBest(g.best);
        setLastScore(score(g));
      }
      paint();
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      running.current = false;
      cancelAnimationFrame(frame);
    };
  }, [playing, visible, paint, getGame]);

  /** A key went down or up, on the real keyboard, the 3D one or an on-screen button. */
  const onKey = useCallback((code: string, down: boolean) => {
    const shared = controls.current;
    const fresh = down && !shared.down.has(code);
    if (down) shared.down.add(code);
    else shared.down.delete(code);
    shared.redraw();

    if (fresh && JUMP_KEYS.has(code)) {
      if (jump(getGame())) setLastScore(null);
      setPlaying(true);
    }
  }, [getGame]);

  const releaseAll = useCallback(() => {
    controls.current.down.clear();
    controls.current.clicking = false;
    controls.current.redraw();
  }, []);

  // The visitor's real keyboard: every key shows on the model; Space, ↑ and W jump.
  useEffect(() => {
    const keydown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || seen.current < 0.6) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable]")) return;
      if ((e.code === "Space" || e.code === "Enter") && target.closest("button, a")) return;
      // Space and ↑ normally scroll the page, so they only jump at the computer or during a run.
      const atComputer = consoleRef.current?.matches(":hover") || consoleRef.current?.contains(document.activeElement);
      const inRun = running.current && game.current?.phase === "running";
      if ((e.code === "Space" || e.code === "ArrowUp") && !atComputer && !inRun) return;
      if (JUMP_KEYS.has(e.code)) e.preventDefault();
      if (!e.repeat) onKey(e.code, true);
    };
    const keyup = (e: KeyboardEvent) => controls.current.down.has(e.code) && onKey(e.code, false);
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", releaseAll);
      releaseAll();
    };
  }, [onKey, releaseAll]);

  /** The 3D mouse copies the visitor's mouse. */
  const followMouse = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = stage.current?.getBoundingClientRect();
    if (e.pointerType !== "mouse" || !r) return;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    controls.current.mouse = {
      x: clamp((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 0.16,
      z: clamp((e.clientY - r.top - r.height / 2) / (r.height / 2)) * 0.22,
    };
    controls.current.redraw();
  };
  const click = (down: boolean) => {
    controls.current.clicking = down;
    controls.current.redraw();
  };

  return (
    <div
      className="mac"
      onPointerMove={followMouse}
      onPointerDown={() => click(true)}
      onPointerUp={() => click(false)}
      onPointerLeave={() => click(false)}
    >
      {children}

      <div className="mac__console" ref={consoleRef}>
        <div
          ref={stage}
          className="mac__stage"
          style={{ aspectRatio: ASPECT }}
          role="group"
          tabIndex={0}
          aria-label="Byte Run, a jumping game. Press space, up arrow or W to jump over the obstacles."
        >
          {near && (
            <SceneBoundary>
              <MacScene controls={controls} onKey={onKey} />
            </SceneBoundary>
          )}

          {/* Tap the screen to jump. A finger starting a run waits for a real tap, so swiping still scrolls. */}
          <div
            className="mac__screen"
            style={SCREEN_BOX}
            onPointerDown={(e) => {
              tapHandled.current = e.pointerType !== "touch" || game.current?.phase === "running";
              if (tapHandled.current) onKey("Space", true);
            }}
            onClick={() => {
              if (tapHandled.current) return;
              onKey("Space", true);
              onKey("Space", false);
            }}
            onPointerUp={() => onKey("Space", false)}
            onPointerCancel={() => onKey("Space", false)}
            onPointerLeave={() => onKey("Space", false)}
          >
            <canvas ref={canvas} aria-hidden="true" />
          </div>
        </div>

        <div className="mac__controls">
          <Pad className="mac__pad--jump" onPress={(down) => onKey("Space", down)}>Jump</Pad>
          <button
            type="button"
            className="btn btn--accent btn--sm"
            onClick={(e) => {
              releaseAll();
              setPlaying(!playing);
              // after a mouse click, hand the keyboard back to the game so Space jumps
              if (e.detail > 0) stage.current?.focus({ preventScroll: true });
            }}
          >
            {playing ? "Pause" : "Play"}
          </button>
        </div>
        <p className="mac__now" aria-live="polite">
          {lastScore === null
            ? `Best ${best} · Tools ${collected.length} of ${TOTAL}`
            : `Game over: ${lastScore}. Best ${best}.`}
        </p>
      </div>

      {/* The whole stack is always listed; tools light up as they are unlocked. */}
      <div className="mac__list">
        {techGroups.map((group) => (
          <section key={group.title} className="mac__track">
            <h3>{group.title}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item.name} className={collected.includes(item.name) ? "is-got" : ""}>
                  <span className="mac__logo">
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path d={logoPath(item.icon)} fill={logoColor(item.icon)} />
                    </svg>
                  </span>
                  {item.name}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
