import type { Metadata } from "next";
import Link from "next/link";
import { categories, projectsIn } from "@/data/projects";
import ProjectList from "@/components/ProjectList";
import { Lines } from "@/components/Split";

export const metadata: Metadata = {
  title: "Work",
  description: "Professional experience, personal projects, freelance work and experiments by Nandini Ray.",
};

export default function WorkPage() {
  return (
    <>
      <section className="page-hero grain" data-nav="dark">
        <div className="wrap">
          <p className="eyebrow" data-reveal>Work</p>
          <h1 className="display-h2 page-hero__h" data-reveal="lines">
            <Lines lines={["Everything", "I've built."]} />
          </h1>
          <nav className="chips" aria-label="Work categories" data-reveal data-delay="0.1">
            {categories.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="chip">{c.label}</a>
            ))}
          </nav>
        </div>
      </section>

      {categories.map((c) => {
        const items = projectsIn(c.id);
        return (
          <section key={c.id} id={c.id} className="work-cat" data-nav="light">
            <div className="wrap">
              <header className="section-head">
                <h2 className="cat-h" data-reveal>{c.label}</h2>
                <p className="lead" data-reveal data-delay="0.05">{c.blurb}</p>
              </header>
              {items.length ? (
                <ProjectList projects={items} />
              ) : (
                <div className="empty" data-reveal>
                  <p>{c.empty}</p>
                  {c.id === "freelance" && <Link href="/contact?type=freelance" className="btn btn--sm">Start a project →</Link>}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
