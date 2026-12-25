import Link from "next/link";
import type { CSSProperties } from "react";
import { accents } from "@/data/projects";
import type { Project } from "@/data/types";
import ImageSlot from "./ImageSlot";

export function accentVars(p: Pick<Project, "accent">) {
  const a = accents[p.accent];
  return { "--c": a.text, "--tint": a.tint, "--shadow": a.shadow } as CSSProperties;
}

export default function ProjectCard({ project: p }: { project: Project }) {
  return (
    <article className="pcard" style={accentVars(p)}>
      <Link href={`/work/${p.slug}`} className="pcard__media" tabIndex={-1} aria-hidden="true">
        <ImageSlot
          ratio="16 / 11"
          sizes="(min-width: 900px) 45vw, 90vw"
          slot={{
            label: "Project screenshot",
            hint: `public/images/projects/${p.slug}-cover.webp`,
            image: p.thumbnail ?? p.cover,
          }}
        />
      </Link>
      <h3 className="pcard__title" data-reveal>{p.title}</h3>
      <ul className="pills pills--center" data-reveal data-delay="0.05">
        {p.year && <li className="pill">{p.year}</li>}
        {p.type && <li className="pill">{p.type}</li>}
        {p.stack?.slice(0, 3).map((s) => <li className="pill" key={s}>{s}</li>)}
        {p.status === "draft" && <li className="pill pill--draft">Details coming soon</li>}
      </ul>
      <p className="pcard__sum" data-reveal data-delay="0.1">{p.summary}</p>
      <div className="pcard__btns" data-reveal data-delay="0.12">
        <Link href={`/work/${p.slug}`} className="btn btn--block">
          Explore case study <span aria-hidden="true">→</span>
        </Link>
        {(p.links?.live || p.links?.github) && (
          <div className="pcard__links">
            {p.links.live && (
              <a className="btn btn--sm" href={p.links.live} target="_blank" rel="noreferrer">View live →</a>
            )}
            {p.links.github && (
              <a className="btn btn--sm" href={p.links.github} target="_blank" rel="noreferrer">GitHub →</a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
