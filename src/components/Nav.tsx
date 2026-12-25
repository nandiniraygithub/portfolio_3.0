"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";

const links = [
  { href: "/", label: "Home" },
  { href: "/#journey", label: "Journey" },
  { href: "/work", label: "Work" },
  { href: "/#hire", label: "Hire me" },
  { href: "/contact", label: "Contact" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    // Keep keyboard focus inside the open menu.
    document.querySelectorAll("main, footer").forEach((el) => el.toggleAttribute("inert", open));
    if (open) {
      const t = setTimeout(() => firstLink.current?.focus(), 350);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") { setOpen(false); btn.current?.focus(); }
      };
      window.addEventListener("keydown", onKey);
      return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); };
    }
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="nav" data-theme="dark" data-open={open}>
        <Link href="/" className="nav__brand" onClick={close} aria-label={`${profile.name} — home`}>
          <span className="nav__logo" aria-hidden="true">NR</span>
          <span className="nav__name">{profile.name}</span>
        </Link>
        <button
          ref={btn}
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="nav__bars" aria-hidden="true"><i /><i /></span>
        </button>
      </header>

      <div id="site-menu" className="menu" data-open={open} inert={!open} role="dialog" aria-modal="true" aria-label="Site menu">
        <nav aria-label="Primary">
          <ul>
            {links.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={l.href} ref={i === 0 ? firstLink : undefined} onClick={close}>
                  <span className="menu__n">0{i + 1}</span>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="menu__foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>
    </>
  );
}
