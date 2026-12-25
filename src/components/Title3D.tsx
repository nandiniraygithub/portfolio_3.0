"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Extruded lettering that turns toward the visitor's pointer. */
export default function Title3D({ text }: { text: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    const area = el?.closest<HTMLElement>("section");
    if (!el || !area || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      el.style.setProperty("--ry", `${clamp((e.clientX - r.left - r.width / 2) / 500) * 22}deg`);
      el.style.setProperty("--rx", `${clamp((r.top + r.height / 2 - e.clientY) / 300) * 18}deg`);
    };
    const rest = () => {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", rest);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", rest);
    };
  }, []);

  let n = 0;
  return (
    <h2 className="title3d" ref={ref} aria-label={text}>
      <span className="title3d__turn" aria-hidden="true">
        {text.split(" ").map((word) => (
          <span className="title3d__word" key={word}>
            {[...word].map((letter, i) => (
              <span className="title3d__letter" key={i} style={{ "--i": n++ } as CSSProperties}>{letter}</span>
            ))}
          </span>
        ))}
      </span>
    </h2>
  );
}
