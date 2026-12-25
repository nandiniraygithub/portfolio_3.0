import Image from "next/image";
import type { CSSProperties } from "react";
import type { ImageSlotInfo } from "@/data/types";

/**
 * Shows a real image when one is supplied; otherwise a clearly-labelled
 * placeholder. Never fills the gap with stock or generated imagery.
 */
export default function ImageSlot({
  slot,
  ratio = "4 / 3",
  sizes = "(min-width: 900px) 50vw, 100vw",
  priority = false,
  parallax = 0.07,
  className = "",
}: {
  slot: ImageSlotInfo;
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  parallax?: number;
  className?: string;
}) {
  const { label, hint, image, embed } = slot;
  return (
    <div
      className={`slot ${embed ? "slot--embed" : image ? "" : "slot--placeholder"} ${className}`}
      style={{ "--ratio": ratio } as CSSProperties}
      data-reveal={embed ? undefined : "image"}
    >
      {embed ? (
        <iframe
          src={embed.src}
          title={embed.title}
          height={embed.height ?? 626}
          allowFullScreen
        />
      ) : image ? (
        <div className="slot__media" data-parallax={parallax > 0 ? parallax : undefined}>
          <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} />
        </div>
      ) : (
        <div>
          <span className="slot__tag">Placeholder</span>
          <p className="slot__label">{label}</p>
          <p className="slot__hint">Add: {hint}</p>
        </div>
      )}
    </div>
  );
}
