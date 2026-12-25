"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/** Floating "take the resume" pill: download the file, or copy a link to it. */
export default function ResumePill({ href }: { href: string }) {
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  // Shown once the visitor is past the hero; tucked away so it never covers the footer.
  useEffect(() => {
    const update = () => {
      const footer = document.querySelector(".footer");
      const atFooter = !!footer && footer.getBoundingClientRect().top < window.innerHeight;
      setVisible(window.scrollY > window.innerHeight * 0.6 && !atFooter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (status === "idle") return;
    const t = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(t);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).href);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <aside className={`rpill${visible ? " is-on" : ""}`} aria-label="Resume" inert={!visible}>
      <Image className="rpill__avatar" src="/images/profile/avatar.png" alt="" width={52} height={52} />
      <p className="rpill__text" role="status">
        {status === "copied" ? "Resume link copied!" : status === "failed" ? "Couldn’t copy the link" : "Hey! Take the resume with you"}
      </p>
      <a className="rpill__btn" href={href} download="Nandini_Ray_Resume.pdf" aria-label="Download resume" title="Download resume">
        <Icon d="M12 3v12m0 0-5-5m5 5 5-5M4 16v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2" />
      </a>
      <span className="rpill__sep" aria-hidden="true" />
      <button type="button" className="rpill__btn" onClick={copy} aria-label="Copy resume link" title="Copy resume link">
        <Icon
          d={
            status === "copied"
              ? "M4 13l5 5L20 7"
              : "M11 8h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3ZM4 15.5A3 3 0 0 1 3 13V6a3 3 0 0 1 3-3h7a3 3 0 0 1 2.5 1"
          }
        />
      </button>
    </aside>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
